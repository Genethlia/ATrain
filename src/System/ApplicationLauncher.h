#pragma once
#include <string>
#include <unordered_map>
#include "System/ApplicationDiscovery.h"

class ApplicationLauncher
{
public:
    explicit ApplicationLauncher(ApplicationDiscovery &discovery); // Constructor for the ApplicationLauncher class
    ~ApplicationLauncher();                                        // Destructor for the ApplicationLauncher class
    bool OpenApplication(const std::string &name);                 // Opens an application by name and returns true if successful, false otherwise

private:
    std::unordered_map<std::string, std::string> applications;
};
