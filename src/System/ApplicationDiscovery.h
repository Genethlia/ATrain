#pragma once
#include "ApplicationInfo.h"

class ApplicationDiscovery
{
public:
    const std::vector<ApplicationInfo> &DiscoverApplications(); // Discovers applications in the system and returns a vector of ApplicationInfo structs

private:
    bool ScanDirectory(const std::filesystem::path &directory, std::vector<ApplicationInfo> &applications); // Scans a directory
};