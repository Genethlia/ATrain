#pragma once
#include <string>
#include <unordered_map>
#include "System/ApplicationDiscovery.h"

class ApplicationLauncher
{
public:
    explicit ApplicationLauncher(const ApplicationDiscovery &discovery); // Constructor for the ApplicationLauncher class
    ~ApplicationLauncher();                                              // Destructor for the ApplicationLauncher class
    bool OpenApplication(const std::string &name);                       // Opens an application by name and returns true if successful, false otherwise

private:
    const ApplicationDiscovery &discovery; // Instance of the ApplicationDiscovery class for discovering applications
    std::unordered_map<std::string, std::string> applicationPaths;
};
