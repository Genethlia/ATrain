#pragma once
#include <string>
#include <unordered_map>
#include <filesystem>

class ApplicationDiscovery
{
public:
    const std::unordered_map<std::string, std::string> &DiscoverApplications(); // Discovers applications in the system and returns a map of application names to their shortlink paths

private:
    bool ScanDirectory(const std::filesystem::path &directory); // Scans a directory
    std::unordered_map<std::string, std::string> applications;
};