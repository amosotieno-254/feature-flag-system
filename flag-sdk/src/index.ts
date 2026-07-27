export class FeatureFlagClient {
  private baseUrl: string;
  private environment: string;

  constructor(baseUrl: string, environment: string) {
    this.baseUrl = baseUrl.replace(/\/$/, "");
    this.environment = environment;
  }

  async isEnabled(
    flagKey: string,
    userId: string,
    defaultValue: boolean = false,
  ): Promise<boolean> {
    try {
      const url = `${this.baseUrl}/evaluate?flag=${encodeURIComponent(flagKey)}&user=${encodeURIComponent(userId)}&env=${encodeURIComponent(this.environment)}`;
      const response = await fetch(url);

      if (!response.ok) {
        return defaultValue;
      }

      const body = await response.json();
      return typeof body.enabled === "boolean" ? body.enabled : defaultValue;
    } catch (error) {
      return defaultValue;
    }
  }
}
