#pragma once
#include "ApplicationInfo.h"

class ApplicationLauncher
{
public:
    explicit ApplicationLauncher(std::vector<ApplicationInfo> apps); // Constructor for the ApplicationLauncher class
    ~ApplicationLauncher();                                          // Destructor for the ApplicationLauncher class
    bool OpenApplication(const std::string &name);                   // Opens an application by name and returns true if successful, false otherwise

private:
    std::vector<ApplicationInfo> applications;

    void RegisterAliases();

    std::vector<const ApplicationInfo *> FindApplications(const std::string &query) const;

    void DebugPrintApplications() const; // Debug function to print the list of applications
};
