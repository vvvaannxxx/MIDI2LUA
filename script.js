class MidiToLuaConverter {
    constructor() {
        this.initializeElements();
        this.bindEvents();
        this.midiData = null;
        this.originalTempo = 120;
    }

    initializeElements() {
        this.fileDropZone = document.getElementById('fileDropZone');
        this.midiFileInput = document.getElementById('midiFileInput');
        this.browseBtn = document.getElementById('browseBtn');
        this.fileInfo = document.getElementById('fileInfo');
        this.fileName = document.getElementById('fileName');
        this.removeFile = document.getElementById('removeFile');
        this.convertBtn = document.getElementById('convertBtn');
        this.outputSection = document.getElementById('outputSection');
        this.outputCode = document.getElementById('outputCode');
        this.outputStats = document.getElementById('outputStats');
        this.copyBtn = document.getElementById('copyBtn');
        this.midi88Toggle = document.getElementById('midi88Toggle');
        this.bpmDetectToggle = document.getElementById('bpmDetectToggle');
    }

    bindEvents() {
        this.browseBtn.addEventListener('click', () => this.midiFileInput.click());
        this.midiFileInput.addEventListener('change', (e) => this.handleFileSelect(e));
        this.removeFile.addEventListener('click', () => this.clearFile());
        this.convertBtn.addEventListener('click', () => this.convertToLua());
        this.copyBtn.addEventListener('click', () => this.copyToClipboard());

        this.fileDropZone.addEventListener('dragover', (e) => {
            e.preventDefault();
            this.fileDropZone.classList.add('drag-over');
        });

        this.fileDropZone.addEventListener('dragleave', () => {
            this.fileDropZone.classList.remove('drag-over');
        });

        this.fileDropZone.addEventListener('drop', (e) => {
            e.preventDefault();
            this.fileDropZone.classList.remove('drag-over');
            const files = e.dataTransfer.files;
            if (files.length > 0) {
                this.handleFile(files[0]);
            }
        });

        this.fileDropZone.addEventListener('click', () => this.midiFileInput.click());
    }

    handleFileSelect(event) {
        const file = event.target.files[0];
        if (file) {
            this.handleFile(file);
        }
    }

    handleFile(file) {
        const fileName = file.name.toLowerCase();
        const isValidMidi = fileName.endsWith('.mid') || fileName.endsWith('.midi') || 
                           file.type === 'audio/midi' || file.type === 'audio/mid' || 
                           file.type === 'application/x-midi';
        
        if (!isValidMidi) {
            alert('Please select a valid MIDI file (.mid or .midi)');
            return;
        }

        this.fileName.textContent = file.name;
        this.fileInfo.style.display = 'flex';
        this.convertBtn.disabled = false;

        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                // Check if MidiParser is available
                if (typeof MidiParser === 'undefined') {
                    console.error('MidiParser library not loaded');
                    alert('MIDI parser library failed to load. Please check your internet connection and try refreshing the page.');
                    this.clearFile();
                    return;
                }

                // Parse the MIDI file
                const arrayBuffer = e.target.result;
                const uint8Array = new Uint8Array(arrayBuffer);
                
                // Basic MIDI file validation
                const header = String.fromCharCode(...uint8Array.slice(0, 4));
                if (header !== 'MThd') {
                    throw new Error('Invalid MIDI file: Missing MIDI header');
                }
                
                console.log('Parsing MIDI file...');
                this.midiData = MidiParser.parse(arrayBuffer);
                console.log('MIDI parsed successfully:', this.midiData);
                
                // Validate parsed data
                if (!this.midiData || !this.midiData.track) {
                    throw new Error('Invalid MIDI structure: No tracks found');
                }
                
                if (this.bpmDetectToggle.checked) {
                    this.detectBPM();
                }
                
                // Show success message
                this.updateFileStatus(`✅ MIDI file loaded successfully! Found ${this.midiData.track.length} track(s)`, 'success');
                
            } catch (error) {
                console.error('Error parsing MIDI:', error);
                console.log('File size:', e.target.result.byteLength, 'bytes');
                console.log('First 16 bytes:', Array.from(new Uint8Array(e.target.result.slice(0, 16))));
                
                let errorMessage = 'Error parsing MIDI file. ';
                
                if (error.message.includes('MidiParser')) {
                    errorMessage += 'The MIDI parser library failed to load. Please refresh the page and try again.';
                } else if (error.message.includes('header')) {
                    errorMessage += 'This doesn\'t appear to be a valid MIDI file format.';
                } else {
                    errorMessage += 'Please ensure it\'s a valid MIDI (.mid or .midi) file.';
                }
                
                alert(errorMessage);
                this.clearFile();
            }
        };
        
        reader.onerror = () => {
            console.error('Error reading file');
            alert('Error reading the file. Please try again.');
            this.clearFile();
        };
        
        reader.readAsArrayBuffer(file);
    }

    updateFileStatus(message, type) {
        // You can use this to show status in the file info area
        console.log(`Status (${type}): ${message}`);
    }

    clearFile() {
        this.midiFileInput.value = '';
        this.fileInfo.style.display = 'none';
        this.convertBtn.disabled = true;
        this.midiData = null;
        this.outputSection.style.display = 'none';
    }

    detectBPM() {
        if (!this.midiData || !this.midiData.track) return;

        let tempo = 500000; // Default: 120 BPM (500000 microseconds per beat)
        
        for (const track of this.midiData.track) {
            for (const event of track.event) {
                if (event.type === 255 && event.metaType === 81) { // Set Tempo meta event
                    tempo = (event.data[0] << 16) | (event.data[1] << 8) | event.data[2];
                    break;
                }
            }
        }

        this.originalTempo = Math.round(60000000 / tempo);
        console.log('Detected BPM:', this.originalTempo);
    }

    midiNoteToFrequency(midiNote) {
        return 440 * Math.pow(2, (midiNote - 69) / 12);
    }

    midiNoteToNoteName(midiNote) {
        const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];
        const octave = Math.floor(midiNote / 12) - 1;
        const note = noteNames[midiNote % 12];
        return `${note}${octave}`;
    }

    convertToLua() {
        if (!this.midiData) return;

        this.convertBtn.querySelector('.btn-text').style.display = 'none';
        this.convertBtn.querySelector('.btn-loader').style.display = 'inline-block';

        setTimeout(() => {
            try {
                const luaScript = this.generateLuaScript();
                this.displayOutput(luaScript);
            } catch (error) {
                console.error('Error converting to Lua:', error);
                alert('Error converting MIDI to Lua. Please check the console for details.');
            }

            this.convertBtn.querySelector('.btn-text').style.display = 'inline';
            this.convertBtn.querySelector('.btn-loader').style.display = 'none';
        }, 1000);
    }

    generateLuaScript() {
        const notes = this.extractNotes();
        const actualTempo = this.originalTempo;

        const luaScript = `-- Generated MIDI to Roblox Lua Script with Modern Theme
-- Original BPM: ${this.originalTempo}
-- Total Notes: ${notes.length}
-- Generated with MIDI to Lua Converter

local Players = game:GetService("Players")
local TweenService = game:GetService("TweenService")
local UserInputService = game:GetService("UserInputService")
local VirtualInputManager = game:GetService("VirtualInputManager")

local player = Players.LocalPlayer
local playerGui = player:WaitForChild("PlayerGui")

-- Ultra-Modern Piano Theme (Glassmorphism Dark Theme)
local function createModernPianoUI()
    -- Create main screen GUI
    local screenGui = Instance.new("ScreenGui")
    screenGui.Name = "ModernPianoPlayer"
    screenGui.Parent = playerGui
    screenGui.ResetOnSpawn = false
    
    -- Main glassmorphic container
    local mainFrame = Instance.new("Frame")
    mainFrame.Size = UDim2.new(0, 520, 0, 400)
    mainFrame.Position = UDim2.new(0.5, -260, 0.5, -200)
    mainFrame.BackgroundColor3 = Color3.fromRGB(20, 25, 35)
    mainFrame.BackgroundTransparency = 0.15
    mainFrame.BorderSizePixel = 0
    mainFrame.Parent = screenGui
    
    -- Add subtle gradient to main frame
    local gradient = Instance.new("UIGradient")
    gradient.Color = ColorSequence.new{
        ColorSequenceKeypoint.new(0, Color3.fromRGB(30, 35, 50)),
        ColorSequenceKeypoint.new(0.5, Color3.fromRGB(25, 30, 45)),
        ColorSequenceKeypoint.new(1, Color3.fromRGB(20, 25, 40))
    }
    gradient.Rotation = 45
    gradient.Parent = mainFrame
    
    -- Glassmorphic border effect
    local mainStroke = Instance.new("UIStroke")
    mainStroke.Color = Color3.fromRGB(139, 92, 246) -- Purple accent
    mainStroke.Thickness = 1.5
    mainStroke.Transparency = 0.4
    mainStroke.Parent = mainFrame
    
    local mainCorner = Instance.new("UICorner")
    mainCorner.CornerRadius = UDim.new(0, 20)
    mainCorner.Parent = mainFrame
    
    -- Glassmorphic title with glow effect
    local titleFrame = Instance.new("Frame")
    titleFrame.Size = UDim2.new(1, -40, 0, 60)
    titleFrame.Position = UDim2.new(0, 20, 0, 15)
    titleFrame.BackgroundColor3 = Color3.fromRGB(255, 255, 255)
    titleFrame.BackgroundTransparency = 0.92
    titleFrame.BorderSizePixel = 0
    titleFrame.Parent = mainFrame
    
    local titleCorner = Instance.new("UICorner")
    titleCorner.CornerRadius = UDim.new(0, 15)
    titleCorner.Parent = titleFrame
    
    local titleStroke = Instance.new("UIStroke")
    titleStroke.Color = Color3.fromRGB(6, 182, 212) -- Cyan accent
    titleStroke.Thickness = 1
    titleStroke.Transparency = 0.6
    titleStroke.Parent = titleFrame
    
    local title = Instance.new("TextLabel")
    title.Size = UDim2.new(1, 0, 1, 0)
    title.Position = UDim2.new(0, 0, 0, 0)
    title.BackgroundTransparency = 1
    title.Text = "🎹 Modern MIDI Player"
    title.TextColor3 = Color3.fromRGB(255, 255, 255)
    title.TextSize = 24
    title.Font = Enum.Font.GothamBold
    title.Parent = titleFrame
    
    -- Add subtle glow to title
    local titleGlow = Instance.new("TextLabel")
    titleGlow.Size = UDim2.new(1, 2, 1, 2)
    titleGlow.Position = UDim2.new(0, -1, 0, -1)
    titleGlow.BackgroundTransparency = 1
    titleGlow.Text = title.Text
    titleGlow.TextColor3 = Color3.fromRGB(139, 92, 246)
    titleGlow.TextSize = title.TextSize
    titleGlow.Font = title.Font
    titleGlow.TextTransparency = 0.7
    titleGlow.ZIndex = title.ZIndex - 1
    titleGlow.Parent = titleFrame
    
    -- Modern glassmorphic button creator
    local function createModernButton(parent, position, size, text, primaryColor, hoverColor)
        local button = Instance.new("TextButton")
        button.Size = size
        button.Position = position
        button.BackgroundColor3 = primaryColor
        button.BackgroundTransparency = 0.8
        button.BorderSizePixel = 0
        button.Text = text
        button.TextColor3 = Color3.fromRGB(255, 255, 255)
        button.TextSize = 16
        button.Font = Enum.Font.GothamBold
        button.Parent = parent
        
        local corner = Instance.new("UICorner")
        corner.CornerRadius = UDim.new(0, 12)
        corner.Parent = button
        
        local stroke = Instance.new("UIStroke")
        stroke.Color = primaryColor
        stroke.Thickness = 1.5
        stroke.Transparency = 0.4
        stroke.Parent = button
        
        -- Micro-interactions with smooth animations
        button.MouseEnter:Connect(function()
            local hoverTween1 = TweenService:Create(button, TweenInfo.new(0.2, Enum.EasingStyle.Quad), {
                BackgroundTransparency = 0.6, 
                BackgroundColor3 = hoverColor
            })
            local hoverTween2 = TweenService:Create(stroke, TweenInfo.new(0.2, Enum.EasingStyle.Quad), {
                Transparency = 0.2, 
                Color = hoverColor
            })
            local scaleTween = TweenService:Create(button, TweenInfo.new(0.1, Enum.EasingStyle.Quad), {
                Size = size + UDim2.new(0, 4, 0, 2)
            })
            hoverTween1:Play()
            hoverTween2:Play()
            scaleTween:Play()
        end)
        
        button.MouseLeave:Connect(function()
            local leaveTween1 = TweenService:Create(button, TweenInfo.new(0.2, Enum.EasingStyle.Quad), {
                BackgroundTransparency = 0.8, 
                BackgroundColor3 = primaryColor
            })
            local leaveTween2 = TweenService:Create(stroke, TweenInfo.new(0.2, Enum.EasingStyle.Quad), {
                Transparency = 0.4, 
                Color = primaryColor
            })
            local scaleTween = TweenService:Create(button, TweenInfo.new(0.1, Enum.EasingStyle.Quad), {
                Size = size
            })
            leaveTween1:Play()
            leaveTween2:Play()
            scaleTween:Play()
        end)
        
        return button
    end
    
    -- Create control buttons with modern styling
    local playButton = createModernButton(
        mainFrame, 
        UDim2.new(0, 20, 0, 200), 
        UDim2.new(0, 110, 0, 40), 
        "▶ Play", 
        Color3.fromRGB(50, 200, 100), 
        Color3.fromRGB(70, 220, 120)
    )
    
    local pauseButton = createModernButton(
        mainFrame, 
        UDim2.new(0, 140, 0, 200), 
        UDim2.new(0, 110, 0, 40), 
        "⏸ Pause", 
        Color3.fromRGB(255, 150, 50), 
        Color3.fromRGB(255, 170, 70)
    )
    
    local stopButton = createModernButton(
        mainFrame, 
        UDim2.new(0, 260, 0, 200), 
        UDim2.new(0, 110, 0, 40), 
        "⏹ Stop", 
        Color3.fromRGB(255, 80, 80), 
        Color3.fromRGB(255, 100, 100)
    )
    
    local closeButton = createModernButton(
        mainFrame, 
        UDim2.new(0, 380, 0, 200), 
        UDim2.new(0, 110, 0, 40), 
        "✕ Close", 
        Color3.fromRGB(120, 120, 140), 
        Color3.fromRGB(140, 140, 160)
    )
    
    -- Tempo control with slider
    local tempoFrame = Instance.new("Frame")
    tempoFrame.Size = UDim2.new(1, -40, 0, 40)
    tempoFrame.Position = UDim2.new(0, 20, 0, 155)
    tempoFrame.BackgroundColor3 = Color3.fromRGB(255, 255, 255)
    tempoFrame.BackgroundTransparency = 0.9
    tempoFrame.BorderSizePixel = 0
    tempoFrame.Parent = mainFrame
    
    local tempoCorner = Instance.new("UICorner")
    tempoCorner.CornerRadius = UDim.new(0, 8)
    tempoCorner.Parent = tempoFrame
    
    local tempoStroke = Instance.new("UIStroke")
    tempoStroke.Color = Color3.fromRGB(139, 92, 246)
    tempoStroke.Thickness = 1
    tempoStroke.Transparency = 0.6
    tempoStroke.Parent = tempoFrame
    
    local tempoLabel = Instance.new("TextLabel")
    tempoLabel.Size = UDim2.new(0, 80, 1, 0)
    tempoLabel.Position = UDim2.new(0, 10, 0, 0)
    tempoLabel.BackgroundTransparency = 1
    tempoLabel.Text = "Tempo:"
    tempoLabel.TextColor3 = Color3.fromRGB(255, 255, 255)
    tempoLabel.TextSize = 14
    tempoLabel.Font = Enum.Font.GothamBold
    tempoLabel.TextXAlignment = Enum.TextXAlignment.Left
    tempoLabel.Parent = tempoFrame
    
    -- Tempo input box
    local tempoInputFrame = Instance.new("Frame")
    tempoInputFrame.Size = UDim2.new(0, 80, 0, 30)
    tempoInputFrame.Position = UDim2.new(0, 100, 0, 5)
    tempoInputFrame.BackgroundColor3 = Color3.fromRGB(55, 65, 81)
    tempoInputFrame.BackgroundTransparency = 0.2
    tempoInputFrame.BorderSizePixel = 0
    tempoInputFrame.Parent = tempoFrame
    
    local inputCorner = Instance.new("UICorner")
    inputCorner.CornerRadius = UDim.new(0, 6)
    inputCorner.Parent = tempoInputFrame
    
    local inputStroke = Instance.new("UIStroke")
    inputStroke.Color = Color3.fromRGB(6, 182, 212)
    inputStroke.Thickness = 1
    inputStroke.Transparency = 0.6
    inputStroke.Parent = tempoInputFrame
    
    local tempoInput = Instance.new("TextBox")
    tempoInput.Size = UDim2.new(1, -10, 1, 0)
    tempoInput.Position = UDim2.new(0, 5, 0, 0)
    tempoInput.BackgroundTransparency = 1
    tempoInput.Text = "1.0"
    tempoInput.PlaceholderText = "1.0"
    tempoInput.TextColor3 = Color3.fromRGB(255, 255, 255)
    tempoInput.TextSize = 14
    tempoInput.Font = Enum.Font.GothamBold
    tempoInput.TextXAlignment = Enum.TextXAlignment.Center
    tempoInput.Parent = tempoInputFrame
    
    -- Tempo multiplier display
    local tempoMultiplierLabel = Instance.new("TextLabel")
    tempoMultiplierLabel.Size = UDim2.new(0, 20, 1, 0)
    tempoMultiplierLabel.Position = UDim2.new(0, 190, 0, 0)
    tempoMultiplierLabel.BackgroundTransparency = 1
    tempoMultiplierLabel.Text = "x"
    tempoMultiplierLabel.TextColor3 = Color3.fromRGB(200, 200, 220)
    tempoMultiplierLabel.TextSize = 14
    tempoMultiplierLabel.Font = Enum.Font.GothamBold
    tempoMultiplierLabel.TextXAlignment = Enum.TextXAlignment.Left
    tempoMultiplierLabel.Parent = tempoFrame
    
    -- BPM display
    local bpmLabel = Instance.new("TextLabel")
    bpmLabel.Size = UDim2.new(0, 150, 1, 0)
    bpmLabel.Position = UDim2.new(0, 220, 0, 0)
    bpmLabel.BackgroundTransparency = 1
    bpmLabel.Text = "BPM: ${this.originalTempo}"
    bpmLabel.TextColor3 = Color3.fromRGB(150, 170, 190)
    bpmLabel.TextSize = 12
    bpmLabel.Font = Enum.Font.Gotham
    bpmLabel.TextXAlignment = Enum.TextXAlignment.Left
    bpmLabel.Parent = tempoFrame
    
    -- Draggable functionality
    local dragConnection
    local isDragging = false
    local dragStart = Vector2.new(0, 0)
    local startPosition = mainFrame.Position
    
    -- Create invisible drag handle over title area
    local dragHandle = Instance.new("Frame")
    dragHandle.Size = UDim2.new(1, 0, 0, 80)
    dragHandle.Position = UDim2.new(0, 0, 0, 0)
    dragHandle.BackgroundTransparency = 1
    dragHandle.Parent = mainFrame
    
    dragHandle.InputBegan:Connect(function(input)
        if input.UserInputType == Enum.UserInputType.MouseButton1 then
            isDragging = true
            dragStart = Vector2.new(input.Position.X, input.Position.Y)
            startPosition = mainFrame.Position
            
            dragConnection = UserInputService.InputChanged:Connect(function(input)
                if input.UserInputType == Enum.UserInputType.MouseMovement and isDragging then
                    local delta = Vector2.new(input.Position.X, input.Position.Y) - dragStart
                    
                    local newPosition = UDim2.new(
                        startPosition.X.Scale,
                        startPosition.X.Offset + delta.X,
                        startPosition.Y.Scale,
                        startPosition.Y.Offset + delta.Y
                    )
                    
                    mainFrame.Position = newPosition
                end
            end)
        end
    end)
    
    dragHandle.InputEnded:Connect(function(input)
        if input.UserInputType == Enum.UserInputType.MouseButton1 and isDragging then
            isDragging = false
            if dragConnection then
                dragConnection:Disconnect()
                dragConnection = nil
            end
        end
    end)
    
    -- Status display with glassmorphism
    local statusFrame = Instance.new("Frame")
    statusFrame.Size = UDim2.new(1, -40, 0, 40)
    statusFrame.Position = UDim2.new(0, 20, 0, 310)
    statusFrame.BackgroundColor3 = Color3.fromRGB(6, 182, 212)
    statusFrame.BackgroundTransparency = 0.85
    statusFrame.BorderSizePixel = 0
    statusFrame.Parent = mainFrame
    
    local statusCorner = Instance.new("UICorner")
    statusCorner.CornerRadius = UDim.new(0, 10)
    statusCorner.Parent = statusFrame
    
    local statusStroke = Instance.new("UIStroke")
    statusStroke.Color = Color3.fromRGB(6, 182, 212)
    statusStroke.Thickness = 1
    statusStroke.Transparency = 0.6
    statusStroke.Parent = statusFrame
    
    local statusLabel = Instance.new("TextLabel")
    statusLabel.Size = UDim2.new(1, -20, 1, 0)
    statusLabel.Position = UDim2.new(0, 10, 0, 0)
    statusLabel.BackgroundTransparency = 1
    statusLabel.Text = "🎵 MIDI Player Ready"
    statusLabel.TextColor3 = Color3.fromRGB(255, 255, 255)
    statusLabel.TextSize = 14
    statusLabel.Font = Enum.Font.GothamMedium
    statusLabel.TextXAlignment = Enum.TextXAlignment.Left
    statusLabel.Parent = statusFrame
    
    -- Progress bar
    local progressFrame = Instance.new("Frame")
    progressFrame.Size = UDim2.new(1, -40, 0, 6)
    progressFrame.Position = UDim2.new(0, 20, 0, 360)
    progressFrame.BackgroundColor3 = Color3.fromRGB(55, 65, 81)
    progressFrame.BackgroundTransparency = 0.3
    progressFrame.BorderSizePixel = 0
    progressFrame.Parent = mainFrame
    
    local progressCorner = Instance.new("UICorner")
    progressCorner.CornerRadius = UDim.new(0, 3)
    progressCorner.Parent = progressFrame
    
    local progressBar = Instance.new("Frame")
    progressBar.Size = UDim2.new(0, 0, 1, 0)
    progressBar.Position = UDim2.new(0, 0, 0, 0)
    progressBar.BackgroundColor3 = Color3.fromRGB(139, 92, 246)
    progressBar.BorderSizePixel = 0
    progressBar.Parent = progressFrame
    
    local progressBarCorner = Instance.new("UICorner")
    progressBarCorner.CornerRadius = UDim.new(0, 3)
    progressBarCorner.Parent = progressBar
    
    return {
        gui = screenGui,
        mainFrame = mainFrame,
        playButton = playButton,
        pauseButton = pauseButton,
        stopButton = stopButton,
        closeButton = closeButton,
        statusLabel = statusLabel,
        statusFrame = statusFrame,
        progressBar = progressBar,
        tempoInput = tempoInput
    }
end

-- MIDI Data
local midiNotes = {
${notes.map(note => `    {time = ${(note.time / 1000).toFixed(3)}, note = ${note.midiNote}, duration = ${(note.duration / 1000).toFixed(3)}, frequency = ${note.frequency.toFixed(2)}}`).join(',\n')}
}

-- Create UI
local ui = createModernPianoUI()

-- MIDI Note to Roblox Piano Key Mapping (Exact Roblox Piano Layout)
-- Based on the actual Roblox piano key mapping you provided
local keyMap = {
    -- Lower octave white keys: 1-0 row
    [36] = "One",    -- C
    [38] = "Two",    -- D  
    [40] = "Three",  -- E
    [41] = "Four",   -- F
    [43] = "Five",   -- G
    [45] = "Six",    -- A
    [47] = "Seven",  -- B
    [48] = "Eight",  -- C
    [50] = "Nine",   -- D
    [52] = "Zero",   -- E
    
    -- Lower octave black keys: Symbols
    [37] = "At",     -- C#/Db (@)
    [39] = "Dollar", -- D#/Eb ($)
    [42] = "Percent",-- F#/Gb (%)
    [44] = "Caret",  -- G#/Ab (^)
    [46] = "Ampersand", -- A#/Bb (&)
    
    -- Middle octave white keys: q-a row
    [53] = "Q",      -- F
    [55] = "W",      -- G
    [57] = "E",      -- A (corrected from H)
    [59] = "R",      -- B (corrected from I)
    [60] = "T",      -- C (corrected from J)
    [62] = "Y",      -- D (corrected from K)
    [64] = "U",      -- E (corrected from L)
    [65] = "I",      -- F (corrected from M)
    [67] = "O",      -- G (corrected from N)
    [69] = "P",      -- A (corrected from O)
    [71] = "A",      -- B (corrected from P)
    
    -- Middle octave black keys: Shift+letters
    [49] = "Asterisk", -- C#/Db (*)
    [51] = "LeftParenthesis", -- D#/Eb (()
    [54] = "LeftShift", -- F#/Gb (Q shifted)
    [56] = "W", -- G#/Ab (W shifted - need to handle shift)
    [58] = "E", -- A#/Bb (E shifted - need to handle shift)
    
    -- Higher octave white keys: s-m row  
    [72] = "S",      -- C (corrected from Q)
    [74] = "D",      -- D (corrected from R)
    [76] = "F",      -- E (corrected from S)
    [77] = "G",      -- F (corrected from T)
    [79] = "H",      -- G (corrected from U)
    [81] = "J",      -- A (corrected from V)
    [83] = "K",      -- B (corrected from W)
    [84] = "L",      -- C (corrected from X)
    [86] = "Z",      -- D (corrected from Y)
    [88] = "X",      -- E (corrected from Z)
    [89] = "C",      -- F (corrected from A)
    [91] = "V",      -- G (corrected from B)
    [93] = "B",      -- A (corrected from C)
    [95] = "N",      -- B (corrected from D)
    [96] = "M",      -- C (corrected from E)
    
    -- Higher octave black keys
    [73] = "S", -- C#/Db (S shifted)
    [75] = "D", -- D#/Eb (D shifted)  
    [78] = "G", -- F#/Gb (G shifted)
    [80] = "H", -- G#/Ab (H shifted)
    [82] = "J", -- A#/Bb (J shifted)
    [85] = "L", -- C#/Db (L shifted)
    [87] = "Z", -- D#/Eb (Z shifted)
    [90] = "C", -- F#/Gb (C shifted)
    [92] = "V", -- G#/Ab (V shifted)
    [94] = "B", -- A#/Bb (B shifted)
}

-- Piano playing functions with proper key duration handling
local activeKeys = {} -- Track which keys are currently pressed

local function pressKey(midiNote)
    local key = keyMap[midiNote]
    if key and not activeKeys[midiNote] then
        activeKeys[midiNote] = true
        pcall(function()
            VirtualInputManager:SendKeyEvent(true, Enum.KeyCode[key], false, game)
        end)
    end
end

local function releaseKey(midiNote)
    local key = keyMap[midiNote] 
    if key and activeKeys[midiNote] then
        activeKeys[midiNote] = false
        pcall(function()
            VirtualInputManager:SendKeyEvent(false, Enum.KeyCode[key], false, game)
        end)
    end
end

-- For backwards compatibility with existing playback
local function playPianoKey(midiNote)
    pressKey(midiNote)
    task.wait(0.05) -- Brief delay to ensure key press registers
end

-- Playback variables
local isPlaying = false
local isPaused = false
local currentCoroutine = nil
local baseTempo = ${(60 / actualTempo).toFixed(4)}
local tempoMultiplier = 1.0

-- Tempo input functionality
local function updateTempo()
    local inputValue = tonumber(ui.tempoInput.Text)
    if inputValue and inputValue > 0 and inputValue <= 5 then
        tempoMultiplier = inputValue
    else
        -- Reset to valid value if invalid input
        ui.tempoInput.Text = tostring(tempoMultiplier)
    end
end

-- Handle tempo input changes
ui.tempoInput.FocusLost:Connect(function(enterPressed)
    updateTempo()
end)

ui.tempoInput.Changed:Connect(function(property)
    if property == "Text" then
        local inputValue = tonumber(ui.tempoInput.Text)
        if inputValue and inputValue > 0 and inputValue <= 5 then
            tempoMultiplier = inputValue
        end
    end
end)

-- Enhanced Play MIDI function with proper note duration handling
local function playMidi()
    if isPlaying then return end
    isPlaying = true
    isPaused = false
    ui.statusLabel.Text = "🎵 Playing MIDI..."
    ui.playButton.Text = "Playing..."
    
    currentCoroutine = coroutine.create(function()
        local startTime = tick()
        local totalNotes = #midiNotes
        local scheduledReleases = {} -- Track scheduled key releases
        
        -- Create events for both note starts and note ends
        local events = {}
        for i, noteData in ipairs(midiNotes) do
            -- Note start event
            table.insert(events, {
                time = noteData.time,
                type = "start",
                note = noteData.note,
                originalIndex = i
            })
            -- Note end event
            table.insert(events, {
                time = noteData.time + noteData.duration,
                type = "end", 
                note = noteData.note
            })
        end
        
        -- Sort all events by time
        table.sort(events, function(a, b) return a.time < b.time end)
        
        for i, event in ipairs(events) do
            while isPaused and isPlaying do
                task.wait(0.1)
            end
            
            if not isPlaying then break end
            
            local targetTime = startTime + event.time * (baseTempo / tempoMultiplier)
            local currentTime = tick()
            
            if targetTime > currentTime then
                task.wait(targetTime - currentTime)
            end
            
            if isPlaying and not isPaused then
                if event.type == "start" then
                    pressKey(event.note)
                    
                    -- Update progress based on original note index
                    if event.originalIndex then
                        local progress = event.originalIndex / totalNotes
                        ui.progressBar.Size = UDim2.new(progress, 0, 1, 0)
                        ui.statusLabel.Text = "🎵 Playing... " .. math.floor(progress * 100) .. "%"
                    end
                elseif event.type == "end" then
                    releaseKey(event.note)
                end
            end
        end
        
        -- Release any remaining keys
        for midiNote, isPressed in pairs(activeKeys) do
            if isPressed then
                releaseKey(midiNote)
            end
        end
        
        isPlaying = false
        ui.playButton.Text = "▶ Play"
        ui.statusLabel.Text = "🎵 Playback completed!"
        ui.progressBar.Size = UDim2.new(0, 0, 1, 0)
    end)
    
    coroutine.resume(currentCoroutine)
end

-- Pause MIDI function
local function pauseMidi()
    if not isPlaying then return end
    isPaused = not isPaused
    if isPaused then
        ui.pauseButton.Text = "▶ Resume"
        ui.statusLabel.Text = "⏸️ Paused"
    else
        ui.pauseButton.Text = "⏸ Pause"
        ui.statusLabel.Text = "🎵 Resumed..."
    end
end

-- Stop MIDI function with proper key cleanup
local function stopMidi()
    isPlaying = false
    isPaused = false
    ui.playButton.Text = "▶ Play"
    ui.pauseButton.Text = "⏸ Pause"
    ui.statusLabel.Text = "⏹️ Stopped"
    ui.progressBar.Size = UDim2.new(0, 0, 1, 0)
    
    -- Release all currently pressed keys
    for midiNote, isPressed in pairs(activeKeys) do
        if isPressed then
            releaseKey(midiNote)
        end
    end
    
    if currentCoroutine then
        currentCoroutine = nil
    end
end

-- Close function
local function closeMidi()
    stopMidi()
    ui.gui:Destroy()
end

-- Button connections
ui.playButton.MouseButton1Click:Connect(playMidi)
ui.pauseButton.MouseButton1Click:Connect(pauseMidi)
ui.stopButton.MouseButton1Click:Connect(stopMidi)
ui.closeButton.MouseButton1Click:Connect(closeMidi)

print("🎹 Modern MIDI Player loaded!")
print("📊 Notes loaded: " .. #midiNotes)
print("⚡ BPM: " .. ${this.originalTempo})
print("🎮 Use the UI buttons to control playback")`;

        return luaScript;
    }

    extractNotes() {
        const notes = [];
        const ticksPerQuarter = this.midiData.timeDivision;
        
        for (const track of this.midiData.track) {
            let currentTick = 0;
            const activeNotes = new Map(); // midiNote -> startTick
            
            for (const event of track.event) {
                currentTick += event.deltaTime;
                
                if (event.type === 9 && event.data[1] > 0) { // Note On
                    const midiNote = event.data[0];
                    activeNotes.set(midiNote, currentTick);
                } else if ((event.type === 8) || (event.type === 9 && event.data[1] === 0)) { // Note Off
                    const midiNote = event.data[0];
                    
                    if (activeNotes.has(midiNote)) {
                        const startTick = activeNotes.get(midiNote);
                        const endTick = currentTick;
                        
                        // Skip if MIDI88 is enabled and note is outside piano range
                        if (this.midi88Toggle.checked && (midiNote < 21 || midiNote > 108)) {
                            activeNotes.delete(midiNote);
                            continue;
                        }
                        
                        const timeMs = (startTick / ticksPerQuarter) * (60000 / this.originalTempo);
                        const durationMs = ((endTick - startTick) / ticksPerQuarter) * (60000 / this.originalTempo);
                        
                        notes.push({
                            time: timeMs,
                            duration: Math.max(durationMs, 100), // Minimum 100ms duration
                            midiNote: midiNote,
                            frequency: this.midiNoteToFrequency(midiNote),
                            noteName: this.midiNoteToNoteName(midiNote)
                        });
                        
                        activeNotes.delete(midiNote);
                    }
                }
            }
        }
        
        // Sort notes by time
        notes.sort((a, b) => a.time - b.time);
        return notes;
    }

    displayOutput(luaScript) {
        this.outputCode.textContent = luaScript;
        
        const notes = this.extractNotes();
        const duration = notes.length > 0 ? Math.max(...notes.map(n => n.time + n.duration)) / 1000 : 0;
        const uniqueNotes = new Set(notes.map(n => n.midiNote)).size;
        
        this.outputStats.innerHTML = `
            <strong>Conversion Stats:</strong><br>
            • Total Notes: ${notes.length}<br>
            • Unique Notes: ${uniqueNotes}<br>
            • Duration: ${duration.toFixed(1)} seconds<br>
            • Detected BPM: ${this.originalTempo}<br>
            • MIDI88 Mode: ${this.midi88Toggle.checked ? 'Enabled' : 'Disabled'}
        `;
        
        this.outputSection.style.display = 'block';
        this.outputSection.scrollIntoView({ behavior: 'smooth' });
    }

    async copyToClipboard() {
        try {
            await navigator.clipboard.writeText(this.outputCode.textContent);
            
            const originalText = this.copyBtn.innerHTML;
            this.copyBtn.innerHTML = '<span class="copy-icon">✓</span> Copied!';
            this.copyBtn.style.background = 'rgba(16, 185, 129, 0.2)';
            this.copyBtn.style.borderColor = '#10b981';
            this.copyBtn.style.color = '#10b981';
            
            setTimeout(() => {
                this.copyBtn.innerHTML = originalText;
                this.copyBtn.style.background = 'rgba(6, 182, 212, 0.1)';
                this.copyBtn.style.borderColor = '#06b6d4';
                this.copyBtn.style.color = '#06b6d4';
            }, 2000);
        } catch (err) {
            console.error('Failed to copy to clipboard:', err);
            alert('Failed to copy to clipboard. Please select and copy manually.');
        }
    }
}

// Initialize the converter when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new MidiToLuaConverter();
});