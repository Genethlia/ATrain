#include "CommandRouter.h"

CommandRouter::CommandRouter(ApplicationLauncher &launcher, WindowManager &windowManager)
    : launcher(launcher), windowManager(windowManager)
{
}

Command CommandRouter::ParseCommand(const std::string &command)
{
    std::istringstream stream(command);

    std::string action;
    std::string arguement;

    stream >> action;
    std::getline(stream >> std::ws, arguement);

    if (arguement.empty())
        return Command();

    std::transform(action.begin(), action.end(), action.begin(), [](unsigned char c)
                   { return std::tolower(c); });

    std::transform(arguement.begin(), arguement.end(), arguement.begin(), [](unsigned char c)
                   { return std::tolower(c); });

    if (action == "open")
        return Command(CommandType::Open, arguement);
    else if (action == "close")
        return Command(CommandType::Close, arguement);
    else if (action == "focus")
        return Command(CommandType::Focus, arguement);
    else if (action == "minimize")
        return Command(CommandType::Minimize, arguement);
    else if (action == "maximize")
        return Command(CommandType::Maximize, arguement);
    else if (action == "restore")
        return Command(CommandType::Restore, arguement);

    return Command();
}

bool CommandRouter::ExecuteCommand(const Command &command)
{
    switch (command.type)
    {
    case CommandType::Open:
        return launcher.OpenApplication(command.argument);
    case CommandType::Close:
        return windowManager.CloseWindowByTitle(command.argument);
    case CommandType::Focus:
        return windowManager.FocusWindowByTitle(command.argument);
    case CommandType::Minimize:
        return windowManager.MinimizeWindowByTitle(command.argument);
    case CommandType::Maximize:
        return windowManager.MaximizeWindowByTitle(command.argument);
    case CommandType::Restore:
        return windowManager.RestoreWindowByTitle(command.argument);
    default:
        return false;
    }
}

Command::Command(CommandType type, std::string arguement)
{
    this->type = type;
    this->argument = arguement;
}
