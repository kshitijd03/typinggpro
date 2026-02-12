import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

const Sidebar = ({ 
  selectedTest, 
  onTestSelect, 
  duration, 
  onDurationChange,
  onGenerateCertificate,
  selectedLanguage,
  bonusButton
}) => {
  const tests = [
    { id: "word-test", name: "Word Typing Test", icon: "⌨️" },
    { id: "home-row", name: "Home Row Practice", icon: "🏠" },
    { id: "sentence-spacing", name: "Sentence Spacing", icon: "📝" },
    { id: "vertical-reach", name: "Vertical Finger Reach", icon: "↕️" },
    { id: "top-row", name: "Top Row Practice", icon: "🔼" },
    { id: "bottom-row", name: "Bottom Row Practice", icon: "🔽" },
  ];

  const durations = [
    { value: 60, label: "1 minute" },
    { value: 120, label: "2 minutes" },
    { value: 180, label: "3 minutes" },
    { value: 300, label: "5 minutes" },
    { value: 600, label: "10 minutes" },
    { value: 900, label: "15 minutes" },
    { value: 999999, label: "No Timer" },
  ];

  return (
    <div className="w-56 bg-white border-r-2 border-blue-200 shadow-lg h-full overflow-y-auto flex-shrink-0">
      <div className="p-4">
        <h2 className="text-lg font-bold text-blue-600 mb-4">Practice Tests</h2>
        
        {/* All Tests */}
        <div className="space-y-1.5 mb-4">
          {tests.map((test) => (
            <Button
              key={test.id}
              data-testid={`test-${test.id}`}
              onClick={() => onTestSelect(test.id)}
              variant={selectedTest === test.id ? "default" : "outline"}
              className={`w-full justify-start text-xs h-9 ${
                selectedTest === test.id
                  ? "bg-blue-600 hover:bg-blue-700 text-white"
                  : "border-blue-300 text-gray-700 hover:bg-blue-50"
              }`}
            >
              <span className="mr-2">{test.icon}</span>
              {test.name}
            </Button>
          ))}
        </div>

        {/* Duration Selector for All Tests */}
        <div className="mt-4 pt-4 border-t-2 border-gray-200">
          <label className="text-xs font-semibold text-gray-700 block mb-2">
            TEST DURATION
          </label>
          <Select value={duration.toString()} onValueChange={(val) => onDurationChange(parseInt(val))}>
            <SelectTrigger data-testid="duration-selector" className="w-full border-blue-300 h-9 text-xs">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {durations.map((dur) => (
                <SelectItem key={dur.value} value={dur.value.toString()}>
                  {dur.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Generate Certificate Button */}
        <div className="mt-4 pt-4 border-t-2 border-gray-200">
          <Button
            data-testid="generate-certificate-btn"
            onClick={onGenerateCertificate}
            className="w-full bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 text-white font-semibold py-2 text-xs"
          >
            📜 Generate Certificate
          </Button>
        </div>

        {/* Bonus Button - Only visible when Hindi is selected */}
        {selectedLanguage === "hindi" && bonusButton?.enabled && (
          <div className="mt-3">
            <button
              data-testid="bonus-button"
              onClick={() => window.open(bonusButton.url, "_blank")}
              className="w-full py-2 px-3 bg-gradient-to-r from-orange-500 to-pink-500 text-white font-semibold rounded-lg shadow-md hover:from-orange-600 hover:to-pink-600 transition-all transform hover:scale-[1.02] text-xs"
            >
              {bonusButton.text}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Sidebar;
