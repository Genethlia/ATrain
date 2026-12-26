#pragma once
#include "System/ApplicationLauncher.h"
#include "System/WindowManager.h"
#include <string>
#include <algorithm>
#include <sstream>
#include <cctype>

enum class CommandType
{
    Open,
    Close,
    Focus,
    Minimize,
    Maximize,
    Restore,
    Unknown
};

struct Command
{
    CommandType type = CommandType::Unknown;
    std::string argument;

    Command(CommandType type = CommandType::Unknown, std::string arguement = "");
};

class CommandRouter // The CommandRouter class is responsible for routing commands to the appropriate handlers
{
public:
    CommandRouter(ApplicationLauncher &launcher, WindowManager &windowManager); // Constructor that takes a reference to an ApplicationLauncher instance
    Command ParseCommand(const std::string &command);                           // Parses the command string and returns the corresponding CommandType
    bool ExecuteCommand(const Command &command);

private:
    ApplicationLauncher &launcher; // Reference to the ApplicationLauncher instance
    WindowManager &windowManager;  // Reference to the WindowManager instance
};