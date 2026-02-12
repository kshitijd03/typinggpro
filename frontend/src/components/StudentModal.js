import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const StudentModal = ({ isOpen, onClose, onSubmit, currentStudent }) => {
  const [studentName, setStudentName] = useState(currentStudent || "");

  const handleSubmit = () => {
    const name = studentName.trim() || "User";
    onSubmit(name);
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-2xl text-blue-600">Student Identification</DialogTitle>
          <DialogDescription>
            Enter the student name for this practice session
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-4 mt-4">
          <div>
            <Label htmlFor="studentName" className="text-gray-700 font-medium">
              Student Name (Optional)
            </Label>
            <Input
              id="studentName"
              data-testid="student-name-input"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
              placeholder="Enter student name or leave empty for 'User'"
              className="mt-2 border-blue-300 focus:border-blue-500"
              autoFocus
              onKeyDown={(e) => e.key === 'Enter' && handleSubmit()}
            />
          </div>
          <Button
            data-testid="submit-student-name"
            onClick={handleSubmit}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3"
          >
            Start Practice
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default StudentModal;
