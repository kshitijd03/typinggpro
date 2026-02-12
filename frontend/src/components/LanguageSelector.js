import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const LanguageSelector = ({ selectedLanguage, onLanguageChange }) => {
  return (
    <div className="flex items-center gap-2">
      <label className="text-sm font-medium text-gray-700">Language:</label>
      <Select value={selectedLanguage} onValueChange={onLanguageChange}>
        <SelectTrigger data-testid="language-selector" className="w-32 border-blue-300">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="english">🇬🇧 English</SelectItem>
          <SelectItem value="hindi">🇮🇳 Hindi</SelectItem>
        </SelectContent>
      </Select>
    </div>
  );
};

export default LanguageSelector;
