-- Ultra-Modern Piano Player Theme for Roblox
-- Glassmorphism Dark Theme with Purple/Cyan Accents
-- Based on 2024-2025 UI Design Trends

local TweenService = game:GetService("TweenService")

local function createModernPianoUI()
    local Players = game:GetService("Players")
    local player = Players.LocalPlayer
    local playerGui = player:WaitForChild("PlayerGui")
    
    -- Create main screen GUI
    local screenGui = Instance.new("ScreenGui")
    screenGui.Name = "ModernPianoPlayer"
    screenGui.Parent = playerGui
    screenGui.ResetOnSpawn = false
    
    -- Main glassmorphic container
    local mainFrame = Instance.new("Frame")
    mainFrame.Size = UDim2.new(0, 520, 0, 350)
    mainFrame.Position = UDim2.new(0.5, -260, 0.5, -175)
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
        
        button.MouseButton1Down:Connect(function()
            local pressTween = TweenService:Create(button, TweenInfo.new(0.05, Enum.EasingStyle.Quad), {
                Size = size - UDim2.new(0, 2, 0, 1)
            })
            pressTween:Play()
        end)
        
        button.MouseButton1Up:Connect(function()
            local releaseTween = TweenService:Create(button, TweenInfo.new(0.05, Enum.EasingStyle.Quad), {
                Size = size + UDim2.new(0, 4, 0, 2)
            })
            releaseTween:Play()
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
    
    -- Modern tempo slider with glassmorphism
    local tempoFrame = Instance.new("Frame")
    tempoFrame.Size = UDim2.new(1, -40, 0, 50)
    tempoFrame.Position = UDim2.new(0, 20, 0, 130)
    tempoFrame.BackgroundColor3 = Color3.fromRGB(255, 255, 255)
    tempoFrame.BackgroundTransparency = 0.9
    tempoFrame.BorderSizePixel = 0
    tempoFrame.Parent = mainFrame
    
    local tempoCorner = Instance.new("UICorner")
    tempoCorner.CornerRadius = UDim.new(0, 12)
    tempoCorner.Parent = tempoFrame
    
    local tempoStroke = Instance.new("UIStroke")
    tempoStroke.Color = Color3.fromRGB(139, 92, 246)
    tempoStroke.Thickness = 1
    tempoStroke.Transparency = 0.6
    tempoStroke.Parent = tempoFrame
    
    local tempoLabel = Instance.new("TextLabel")
    tempoLabel.Size = UDim2.new(0, 100, 1, 0)
    tempoLabel.Position = UDim2.new(0, 10, 0, 0)
    tempoLabel.BackgroundTransparency = 1
    tempoLabel.Text = "Tempo: 1.0x"
    tempoLabel.TextColor3 = Color3.fromRGB(255, 255, 255)
    tempoLabel.TextSize = 16
    tempoLabel.Font = Enum.Font.GothamBold
    tempoLabel.TextXAlignment = Enum.TextXAlignment.Left
    tempoLabel.Parent = tempoFrame
    
    -- Status display with glassmorphism
    local statusFrame = Instance.new("Frame")
    statusFrame.Size = UDim2.new(1, -40, 0, 40)
    statusFrame.Position = UDim2.new(0, 20, 0, 260)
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
    
    -- Progress bar (initially hidden)
    local progressFrame = Instance.new("Frame")
    progressFrame.Size = UDim2.new(1, -40, 0, 6)
    progressFrame.Position = UDim2.new(0, 20, 0, 310)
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
    
    -- Floating particles effect
    local function createFloatingParticle()
        local particle = Instance.new("Frame")
        particle.Size = UDim2.new(0, math.random(2, 4), 0, math.random(2, 4))
        particle.Position = UDim2.new(0, math.random(0, 520), 0, 350)
        particle.BackgroundColor3 = Color3.fromRGB(
            139 + math.random(-30, 30), 
            92 + math.random(90, 120), 
            246
        )
        particle.BackgroundTransparency = 0.7
        particle.BorderSizePixel = 0
        particle.Parent = mainFrame
        
        local corner = Instance.new("UICorner")
        corner.CornerRadius = UDim.new(1, 0)
        corner.Parent = particle
        
        -- Animate particle floating upward
        local floatTween = TweenService:Create(
            particle, 
            TweenInfo.new(math.random(3, 8), Enum.EasingStyle.Sine, Enum.EasingDirection.Out),
            {
                Position = UDim2.new(0, particle.Position.X.Offset + math.random(-50, 50), 0, -10),
                BackgroundTransparency = 1
            }
        )
        
        floatTween:Play()
        floatTween.Completed:Connect(function()
            particle:Destroy()
        end)
    end
    
    -- Spawn particles periodically
    task.spawn(function()
        while mainFrame.Parent do
            task.wait(math.random(1, 3))
            if math.random() > 0.7 then -- 30% chance
                createFloatingParticle()
            end
        end
    end)
    
    -- Return UI elements for external control
    return {
        gui = screenGui,
        mainFrame = mainFrame,
        playButton = playButton,
        pauseButton = pauseButton,
        stopButton = stopButton,
        closeButton = closeButton,
        statusLabel = statusLabel,
        statusFrame = statusFrame,
        tempoLabel = tempoLabel,
        progressBar = progressBar,
        progressFrame = progressFrame
    }
end

-- Export the theme creation function
return createModernPianoUI