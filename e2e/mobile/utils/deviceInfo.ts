import { execSync } from "node:child_process";

export const getDeviceOS = (): string => {
  const config = process.env.DETOX_CONFIGURATION || "";
  if (config.includes("ios")) return "iOS";
  if (config.includes("android")) return "Android";
  return "unknown";
};

export const getDeviceVersion = (): string => {
  const os = getDeviceOS();

  if (os === "Android") {
    try {
      const devicesOutput = execSync("adb devices", { encoding: "utf8" });
      // Filter for attached devices/emulators
      const lines = devicesOutput.split("\n").filter(line => line.trim().length > 0);
      // Skip "List of devices attached" line
      const deviceLines = lines.filter(line => !line.startsWith("List of devices"));

      // Grab the first available device
      if (deviceLines.length > 0) {
        const deviceId = deviceLines[0].split(/\s+/)[0];
        if (deviceId) {
          const version = execSync(`adb -s ${deviceId} shell getprop ro.build.version.release`, {
            encoding: "utf8",
            stdio: ["ignore", "pipe", "ignore"], // Ignore stderr to avoid noise
          }).trim();
          return version;
        }
      }
    } catch (error) {
      console.warn("Error fetching Android version:", error);
    }
  } else if (os === "iOS") {
    try {
      const devicesOutput = execSync("xcrun simctl list devices", { encoding: "utf8" });
      const lines = devicesOutput.split("\n");
      let currentRuntime = "";

      for (const line of lines) {
        if (line.startsWith("--") && line.endsWith("--")) {
          currentRuntime = line.replace(/^-- | --$/g, "");
        }

        // Look for a booted simulator
        if (line.includes("(Booted)")) {
          // Extract version from runtime (e.g., "iOS 17.2" -> "17.2")
          const versionMatch = currentRuntime.match(/iOS\s+(\d+(\.\d+)*)/);
          if (versionMatch) {
            return versionMatch[1];
          }
        }
      }
    } catch (error) {
      console.warn("Error fetching iOS version:", error);
    }
  }

  return "unknown";
};
