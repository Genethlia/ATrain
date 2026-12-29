#pragma once
#include <string>
#include <vector>
#include <filesystem>

namespace System
{
    enum class ApplicationType
    {
        Shortcut,
        Executable,
        InternetShortcut,
        System
    };
}

struct ApplicationInfo
{
    std::string name;
    std::filesystem::path path;
    std::vector<std::string> aliases;
    System::ApplicationType type;
};