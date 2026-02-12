import { useState, useEffect, useCallback } from "react";
import axios from "axios";
import { API } from "@/App";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { practiceContent as defaultEnglishContent } from "@/data/practiceContent";
import { hindiContent as defaultHindiContent } from "@/data/hindiContent";

const PRACTICE_TESTS = [
  { id: "home-row", name: "Home Row Practice" },
  { id: "sentence-spacing", name: "Sentence Spacing Practice" },
  { id: "vertical-reach", name: "Vertical Finger Reach Practice" },
  { id: "top-row", name: "Top Row Practice" },
  { id: "bottom-row", name: "Bottom Row Practice" },
];

const PracticeContentManager = () => {
  const [selectedLanguage, setSelectedLanguage] = useState("english");
  const [selectedTest, setSelectedTest] = useState("home-row");
  const [customContent, setCustomContent] = useState({});
  const [editContent, setEditContent] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });

  const getAuthHeaders = useCallback(() => {
    const token = localStorage.getItem("token");
    return { Authorization: `Bearer ${token}` };
  }, []);

  const loadCustomContent = useCallback(async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${API}/admin/practice-content`, {
        headers: getAuthHeaders(),
      });
      setCustomContent(response.data);
    } catch (err) {
      console.error("Error loading content:", err);
      setMessage({ type: "error", text: "Failed to load custom content" });
    } finally {
      setLoading(false);
    }
  }, [getAuthHeaders]);

  useEffect(() => {
    loadCustomContent();
  }, [loadCustomContent]);

  const getDefaultContent = (language, testId) => {
    if (language === "english") {
      const test = defaultEnglishContent[testId];
      if (typeof test === "string") return test;
      if (test?.content) return test.content;
      return "";
    } else {
      const test = defaultHindiContent[testId];
      if (typeof test === "string") return test;
      if (Array.isArray(test)) return test.join(" ");
      return "";
    }
  };

  const getCurrentContent = useCallback(() => {
    const custom = customContent[selectedLanguage]?.[selectedTest];
    if (custom) return custom;
    return getDefaultContent(selectedLanguage, selectedTest);
  }, [customContent, selectedLanguage, selectedTest]);

  useEffect(() => {
    setEditContent(getCurrentContent());
  }, [getCurrentContent]);

  const handleSave = async () => {
    try {
      setSaving(true);
      await axios.put(
        `${API}/admin/practice-content`,
        {
          language: selectedLanguage,
          test_id: selectedTest,
          content: editContent,
        },
        { headers: getAuthHeaders() }
      );
      setMessage({ type: "success", text: "Content saved successfully!" });
      loadCustomContent();
    } catch (err) {
      console.error("Error saving content:", err);
      setMessage({
        type: "error",
        text: err.response?.data?.detail || "Failed to save content",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleResetToDefault = async () => {
    if (
      !window.confirm(
        `Reset ${PRACTICE_TESTS.find((t) => t.id === selectedTest)?.name} (${selectedLanguage}) to default content?`
      )
    ) {
      return;
    }

    try {
      setSaving(true);
      await axios.put(
        `${API}/admin/practice-content`,
        {
          language: selectedLanguage,
          test_id: selectedTest,
          content: null,
        },
        { headers: getAuthHeaders() }
      );
      setMessage({ type: "success", text: "Content reset to default!" });
      loadCustomContent();
      setEditContent(getDefaultContent(selectedLanguage, selectedTest));
    } catch (err) {
      console.error("Error resetting content:", err);
      setMessage({ type: "error", text: "Failed to reset content" });
    } finally {
      setSaving(false);
    }
  };

  const handleResetAll = async () => {
    if (
      !window.confirm(
        "Reset ALL practice content for both languages to defaults? This cannot be undone."
      )
    ) {
      return;
    }

    try {
      setSaving(true);
      await axios.post(
        `${API}/admin/practice-content/reset-all`,
        {},
        { headers: getAuthHeaders() }
      );
      setMessage({
        type: "success",
        text: "All content reset to defaults!",
      });
      loadCustomContent();
      setEditContent(getDefaultContent(selectedLanguage, selectedTest));
    } catch (err) {
      console.error("Error resetting all content:", err);
      setMessage({ type: "error", text: "Failed to reset all content" });
    } finally {
      setSaving(false);
    }
  };

  const isCustomContent = () => {
    return customContent[selectedLanguage]?.[selectedTest] != null;
  };

  useEffect(() => {
    if (message.text) {
      const timer = setTimeout(() => {
        setMessage({ type: "", text: "" });
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [message]);

  return (
    <Card className="border-2 border-blue-200">
      <CardHeader>
        <CardTitle className="text-xl text-blue-600">
          Practice Content Manager
        </CardTitle>
        <CardDescription>
          Customize the text content for each practice test. Changes will be
          visible to all users.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Message Display */}
        {message.text && (
          <div
            data-testid="content-manager-message"
            className={`p-3 rounded-lg ${
              message.type === "success"
                ? "bg-green-50 border border-green-300 text-green-700"
                : "bg-red-50 border border-red-300 text-red-700"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Selectors */}
        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label className="mb-2 block">Language</Label>
            <Select
              value={selectedLanguage}
              onValueChange={setSelectedLanguage}
            >
              <SelectTrigger data-testid="language-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="english">English</SelectItem>
                <SelectItem value="hindi">Hindi (Devlys 010)</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <Label className="mb-2 block">Practice Test</Label>
            <Select value={selectedTest} onValueChange={setSelectedTest}>
              <SelectTrigger data-testid="test-select">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {PRACTICE_TESTS.map((test) => (
                  <SelectItem key={test.id} value={test.id}>
                    {test.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Status Badge */}
        <div className="flex items-center gap-2">
          <span className="text-sm text-gray-600">Status:</span>
          {isCustomContent() ? (
            <span className="px-2 py-1 text-xs font-medium bg-blue-100 text-blue-700 rounded">
              Custom Content
            </span>
          ) : (
            <span className="px-2 py-1 text-xs font-medium bg-gray-100 text-gray-600 rounded">
              Default Content
            </span>
          )}
        </div>

        {/* Content Editor */}
        <div>
          <Label className="mb-2 block">
            Content (words separated by spaces)
          </Label>
          {loading ? (
            <div className="h-40 flex items-center justify-center bg-gray-50 rounded border">
              <p className="text-gray-500">Loading...</p>
            </div>
          ) : (
            <Textarea
              data-testid="content-editor"
              value={editContent}
              onChange={(e) => setEditContent(e.target.value)}
              className={`h-40 font-mono text-sm ${
                selectedLanguage === "hindi" ? "hindi-text" : ""
              }`}
              placeholder="Enter practice words separated by spaces..."
            />
          )}
          <p className="mt-1 text-xs text-gray-500">
            Word count: {editContent.split(/\s+/).filter(Boolean).length}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-wrap gap-3">
          <Button
            data-testid="save-content-btn"
            onClick={handleSave}
            disabled={saving || loading}
            className="bg-blue-600 hover:bg-blue-700"
          >
            {saving ? "Saving..." : "Save Changes"}
          </Button>
          <Button
            data-testid="reset-single-btn"
            onClick={handleResetToDefault}
            disabled={saving || loading || !isCustomContent()}
            variant="outline"
            className="border-orange-500 text-orange-600 hover:bg-orange-50"
          >
            Reset This Test to Default
          </Button>
          <Button
            data-testid="reset-all-btn"
            onClick={handleResetAll}
            disabled={saving || loading}
            variant="outline"
            className="border-red-500 text-red-600 hover:bg-red-50"
          >
            Reset All to Defaults
          </Button>
        </div>

        {/* Hindi Notice */}
        {selectedLanguage === "hindi" && (
          <div className="p-3 bg-yellow-50 border border-yellow-300 rounded text-sm">
            <strong>Note:</strong> Hindi content uses Devlys 010 font encoding.
            Make sure to enter content in the correct format for proper display.
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PracticeContentManager;
