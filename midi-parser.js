// Simple MIDI Parser - No external dependencies required
class SimpleMidiParser {
    static parse(arrayBuffer) {
        const bytes = new Uint8Array(arrayBuffer);
        let pos = 0;
        
        // Read header
        const header = this.readString(bytes, pos, 4);
        if (header !== 'MThd') {
            throw new Error('Invalid MIDI file: Missing MThd header');
        }
        pos += 4;
        
        const headerLength = this.readInt32(bytes, pos);
        pos += 4;
        
        const format = this.readInt16(bytes, pos);
        pos += 2;
        
        const trackCount = this.readInt16(bytes, pos);
        pos += 2;
        
        const timeDivision = this.readInt16(bytes, pos);
        pos += 2;
        
        // Skip any extra header data
        pos += (headerLength - 6);
        
        const tracks = [];
        
        // Read tracks
        for (let i = 0; i < trackCount && pos < bytes.length; i++) {
            const track = this.parseTrack(bytes, pos);
            if (track) {
                tracks.push(track);
                pos = track.nextPos;
            }
        }
        
        return {
            format: format,
            trackCount: trackCount,
            timeDivision: timeDivision,
            track: tracks.map(t => ({event: t.events}))
        };
    }
    
    static parseTrack(bytes, startPos) {
        let pos = startPos;
        
        // Check for track header
        const trackHeader = this.readString(bytes, pos, 4);
        if (trackHeader !== 'MTrk') {
            // Skip this chunk
            return null;
        }
        pos += 4;
        
        const trackLength = this.readInt32(bytes, pos);
        pos += 4;
        
        const trackEnd = pos + trackLength;
        const events = [];
        let runningStatus = 0;
        
        while (pos < trackEnd && pos < bytes.length) {
            try {
                // Read delta time
                const deltaTime = this.readVarLength(bytes, pos);
                pos = deltaTime.nextPos;
                
                // Read event
                let eventByte = bytes[pos];
                let eventType, channel;
                
                if (eventByte >= 0x80) {
                    // Status byte
                    runningStatus = eventByte;
                    pos++;
                } else {
                    // Use running status
                    eventByte = runningStatus;
                }
                
                if (eventByte === 0xFF) {
                    // Meta event
                    const metaType = bytes[pos];
                    pos++;
                    const length = this.readVarLength(bytes, pos);
                    pos = length.nextPos;
                    
                    const data = Array.from(bytes.slice(pos, pos + length.value));
                    pos += length.value;
                    
                    events.push({
                        deltaTime: deltaTime.value,
                        type: 255,
                        metaType: metaType,
                        data: data
                    });
                } else if (eventByte >= 0x80) {
                    // Channel event
                    eventType = (eventByte >> 4) & 0x0F;
                    channel = eventByte & 0x0F;
                    
                    let data = [];
                    
                    // Read data bytes based on event type
                    if (eventType === 8 || eventType === 9 || eventType === 10 || eventType === 11 || eventType === 14) {
                        // Two data bytes
                        if (pos < bytes.length) data.push(bytes[pos++]);
                        if (pos < bytes.length) data.push(bytes[pos++]);
                    } else if (eventType === 12 || eventType === 13) {
                        // One data byte
                        if (pos < bytes.length) data.push(bytes[pos++]);
                    }
                    
                    events.push({
                        deltaTime: deltaTime.value,
                        type: eventType,
                        channel: channel,
                        data: data
                    });
                } else {
                    // Skip unknown event
                    pos++;
                }
            } catch (e) {
                console.warn('Error parsing event at position', pos, ':', e);
                pos++;
            }
        }
        
        return {
            events: events,
            nextPos: trackEnd
        };
    }
    
    static readString(bytes, pos, length) {
        return String.fromCharCode(...bytes.slice(pos, pos + length));
    }
    
    static readInt16(bytes, pos) {
        return (bytes[pos] << 8) | bytes[pos + 1];
    }
    
    static readInt32(bytes, pos) {
        return (bytes[pos] << 24) | (bytes[pos + 1] << 16) | (bytes[pos + 2] << 8) | bytes[pos + 3];
    }
    
    static readVarLength(bytes, pos) {
        let value = 0;
        let currentPos = pos;
        
        for (let i = 0; i < 4; i++) {
            if (currentPos >= bytes.length) break;
            
            const byte = bytes[currentPos++];
            value = (value << 7) | (byte & 0x7F);
            
            if ((byte & 0x80) === 0) {
                break;
            }
        }
        
        return {
            value: value,
            nextPos: currentPos
        };
    }
}

// Make it available globally
window.MidiParser = SimpleMidiParser;