#pragma once
#include "ApplicationInfo.h"

class ApplicationLauncher
{
public:
    explicit ApplicationLauncher(std::vector<ApplicationInfo> applications); // Constructor for the ApplicationLauncher class
    ~ApplicationLauncher();                                                  // Destructor for the ApplicationLauncher class
    bool OpenApplication(const std::string &name);                           // Opens an application by name and returns true if successful, false otherwise

private:
    std::vector<ApplicationInfo> applications;

    void RegisterAliases();

    std::vector<ApplicationInfo *> FindApplications(const std::string &query) const;
};
