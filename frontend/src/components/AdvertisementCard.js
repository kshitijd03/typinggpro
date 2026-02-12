const AdvertisementCard = ({ instituteTagline, contactNumber, userName, position = "left" }) => {
  return (
    <div className={`bg-gradient-to-br from-blue-50 to-white p-4 rounded-lg shadow-md border-2 border-blue-200 ${
      position === "right" ? "min-h-[400px]" : ""
    }`}>
      <div className="text-center">
        <div className="text-3xl mb-3">🏫</div>
        <h3 className="text-lg font-bold text-blue-700 mb-2">{userName}'s Institute</h3>
        {instituteTagline && (
          <p className="text-sm text-gray-700 mb-3 italic">"{instituteTagline}"</p>
        )}
        {contactNumber && (
          <div className="mt-3 p-2 bg-white rounded border border-blue-300">
            <p className="text-xs text-gray-600">Contact:</p>
            <p className="text-sm font-semibold text-blue-600">{contactNumber}</p>
          </div>
        )}
        {position === "right" && (
          <div className="mt-6 space-y-3">
            <div className="p-3 bg-white rounded border border-blue-200">
              <p className="text-xs font-semibold text-gray-700">✓ Professional Training</p>
            </div>
            <div className="p-3 bg-white rounded border border-blue-200">
              <p className="text-xs font-semibold text-gray-700">✓ Expert Instructors</p>
            </div>
            <div className="p-3 bg-white rounded border border-blue-200">
              <p className="text-xs font-semibold text-gray-700">✓ Industry Standard Curriculum</p>
            </div>
          </div>
        )}
      </div>
      {position === "left" && (
        <div className="mt-4 text-center">
          <p className="text-xs text-gray-500">Powered by GFO IT Solutions</p>
        </div>
      )}
    </div>
  );
};

export default AdvertisementCard;
