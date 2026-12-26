#pragma once
#include <string>
#include <unordered_map>
#include <filesystem>

class ApplicationDiscovery
{
public:
    std::unordered_map<std::string, std::string> DiscoverApplications(); // Discovers applications in the system and returns a map of application names to their executable paths

private:
    bool ScanDirectory(const std::filesystem::path &directory); // Scans a directory
    std::unordered_map<std::string, std::string> applications;
};