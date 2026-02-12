import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { API } from "@/App";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

const BonusButtonSettings = () => {
  const [settings, setSettings] = useState({
    enabled: true,
    text: "🎁 Click Here for Bonus",
    url: "https://www.google.com",
  });
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("token");
    return { Authorization: `Bearer ${token}` };
  }, []);

  const loadSettings = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/settings/bonus-button`, {
        headers: getAuthHeaders(),
      });
      setSettings(response.data);
    } catch (err) {
      console.error("Error loading settings:", err);
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    loadSettings();
  }, [loadSettings]);

  const handleSave = async () => {
    try {
      setSaving(true);
      await axios.put(`${API}/admin/settings/bonus-button`, settings, {
        headers: getAuthHeaders(),
      });
      setMessage({ type: "success", text: "Settings saved successfully!" });
    } catch (err) {
      console.error("Error saving settings:", err);
      setMessage({ type: "error", text: "Failed to save settings" });
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => setMessage({ type: "", text: "" }), 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <Card className="border-2 border-blue-200">
      <CardHeader>
        <CardTitle className="text-xl text-blue-600">
          Bonus Button Settings
        </CardTitle>
        <CardDescription>
          Configure the bonus button that appears when Hindi language is selected
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {message.text && (
          <div
            className={`p-3 rounded-lg ${
              message.type === "success"
                ? "bg-green-50 border border-green-300 text-green-700"
                : "bg-red-50 border border-red-300 text-red-700"
            }`}
          >
            {message.text}
          </div>
        )}

        {loading ? (
          <div className="text-center py-4 text-gray-500">Loading...</div>
        ) : (
          <>
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-base">Enable Bonus Button</Label>
                <p className="text-sm text-gray-500">
                  Show the bonus button when Hindi is selected
                </p>
              </div>
              <Switch
                data-testid="bonus-enabled-switch"
                checked={settings.enabled}
                onCheckedChange={(checked) =>
                  setSettings({ ...settings, enabled: checked })
                }
              />
            </div>

            <div>
              <Label>Button Text</Label>
              <Input
                data-testid="bonus-text-input"
                value={settings.text}
                onChange={(e) =>
                  setSettings({ ...settings, text: e.target.value })
                }
                placeholder="Enter button text"
              />
            </div>

            <div>
              <Label>Target URL</Label>
              <Input
                data-testid="bonus-url-input"
                value={settings.url}
                onChange={(e) =>
                  setSettings({ ...settings, url: e.target.value })
                }
                placeholder="https://example.com"
              />
            </div>

            {/* Preview */}
            <div className="p-4 bg-gray-50 rounded-lg">
              <p className="text-sm text-gray-600 mb-2">Preview:</p>
              {settings.enabled ? (
                <button
                  className="w-full py-3 px-4 bg-gradient-to-r from-orange-500 to-pink-500 text-white font-semibold rounded-lg shadow-md hover:from-orange-600 hover:to-pink-600 transition-all"
                  onClick={() => window.open(settings.url, "_blank")}
                >
                  {settings.text}
                </button>
              ) : (
                <p className="text-gray-400 italic">Button is disabled</p>
              )}
            </div>

            <Button
              data-testid="save-bonus-settings"
              onClick={handleSave}
              disabled={saving}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              {saving ? "Saving..." : "Save Settings"}
            </Button>
          </>
        )}
      </CardContent>
    </Card>
  );
};

export default BonusButtonSettings;
