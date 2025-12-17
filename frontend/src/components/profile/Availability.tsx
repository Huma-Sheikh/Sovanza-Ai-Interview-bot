import { useState } from 'react';
import { X, Plus } from 'lucide-react';

interface TimeSlot {
  id: string;
  start: string;
  end: string;
}

interface DaySchedule {
  day: string;
  label: string;
  slots: TimeSlot[];
  unavailable: boolean;
}

export function Availability() {
  const [availabilityToStart, setAvailabilityToStart] = useState('Immediately');
  const [preferredHours, setPreferredHours] = useState('');
  const [timezone, setTimezone] = useState('');
  
  const [schedule, setSchedule] = useState<DaySchedule[]>([
    { day: 'S', label: 'Sunday', slots: [], unavailable: true },
    { day: 'M', label: 'Monday', slots: [{ id: '1', start: '9:00am', end: '5:00pm' }], unavailable: false },
    { day: 'T', label: 'Tuesday', slots: [{ id: '2', start: '9:00am', end: '5:00pm' }], unavailable: false },
    { day: 'W', label: 'Wednesday', slots: [{ id: '3', start: '9:00am', end: '5:00pm' }], unavailable: false },
    { day: 'T', label: 'Thursday', slots: [{ id: '4', start: '9:00am', end: '5:00pm' }], unavailable: false },
    { day: 'F', label: 'Friday', slots: [{ id: '5', start: '9:00am', end: '5:00pm' }], unavailable: false },
    { day: 'S', label: 'Saturday', slots: [], unavailable: true },
  ]);

  const addTimeSlot = (dayIndex: number) => {
    const newSchedule = [...schedule];
    const newSlot: TimeSlot = {
      id: Date.now().toString(),
      start: '9:00am',
      end: '5:00pm',
    };
    newSchedule[dayIndex].slots.push(newSlot);
    newSchedule[dayIndex].unavailable = false;
    setSchedule(newSchedule);
  };

  const removeTimeSlot = (dayIndex: number, slotId: string) => {
    const newSchedule = [...schedule];
    const day = newSchedule[dayIndex];
    day.slots = day.slots.filter(s => s.id !== slotId);
    if (day.slots.length === 0) {
      day.unavailable = true;
    }
    setSchedule(newSchedule);
  };

  const toggleUnavailable = (dayIndex: number) => {
    const newSchedule = [...schedule];
    newSchedule[dayIndex].unavailable = !newSchedule[dayIndex].unavailable;
    if (newSchedule[dayIndex].unavailable) {
      newSchedule[dayIndex].slots = [];
    } else {
      newSchedule[dayIndex].slots = [{ id: Date.now().toString(), start: '9:00am', end: '5:00pm' }];
    }
    setSchedule(newSchedule);
  };

  const updateTimeSlot = (dayIndex: number, slotId: string, field: 'start' | 'end', value: string) => {
    const newSchedule = [...schedule];
    const slot = newSchedule[dayIndex].slots.find(s => s.id === slotId);
    if (slot) {
      slot[field] = value;
    }
    setSchedule(newSchedule);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Availability</h2>
        <p className="text-gray-600">Set when you are typically available for work.</p>
      </div>

      {/* Status Alert */}
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <p className="text-red-700 font-medium mb-2">Your availability is missing</p>
        <ul className="list-disc list-inside text-red-600 text-sm space-y-1">
          <li>Time zone</li>
          <li>Preferred weekly hours</li>
        </ul>
        <p className="text-gray-500 text-sm mt-2">Last updated: 12/04/25</p>
      </div>

      {/* Availability to start */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Availability to start <span className="text-red-500">*</span>
        </label>
        <p className="text-sm text-gray-600 mb-2">How soon you could begin a new role if offered</p>
        <select
          value={availabilityToStart}
          onChange={(e) => setAvailabilityToStart(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none"
        >
          <option value="Immediately">Immediately</option>
          <option value="1 week">1 week</option>
          <option value="2 weeks">2 weeks</option>
          <option value="1 month">1 month</option>
        </select>
      </div>

      {/* Preferred time commitment */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">
          Preferred time commitment <span className="text-red-500">*</span>
        </label>
        <p className="text-sm text-gray-600 mb-2">Ideal number of hours you'd like to work each week</p>
        <input
          type="text"
          value={preferredHours}
          onChange={(e) => setPreferredHours(e.target.value)}
          placeholder="Ex: 40"
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none"
        />
      </div>

      {/* Timezone */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Timezone</label>
        <p className="text-sm text-gray-600 mb-2">Select the time zone you primarily work from. This will be used to interpret your weekly availability hours.</p>
        <select
          value={timezone}
          onChange={(e) => setTimezone(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none"
        >
          <option value="">Select timezone</option>
          <option value="EST">Eastern Standard Time (EST)</option>
          <option value="PST">Pacific Standard Time (PST)</option>
          <option value="CST">Central Standard Time (CST)</option>
          <option value="GMT">Greenwich Mean Time (GMT)</option>
        </select>
      </div>

      {/* Working hours */}
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Working hours</label>
        <p className="text-sm text-gray-600 mb-4">Select when you are typically available to work.</p>
        
        <div className="space-y-3">
          {schedule.map((day, dayIndex) => (
            <div key={day.day} className="flex items-center gap-3">
              <div className="w-8 text-sm font-medium text-gray-700">{day.day}</div>
              
              {day.unavailable ? (
                <div className="flex-1 flex items-center">
                  <span className="text-gray-600">Unavailable</span>
                  <button
                    onClick={() => toggleUnavailable(dayIndex)}
                    className="ml-auto w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                  >
                    <Plus className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
              ) : (
                <div className="flex-1 flex flex-wrap items-center gap-2">
                  {day.slots.map((slot) => (
                    <div key={slot.id} className="flex items-center gap-2">
                      <input
                        type="text"
                        value={slot.start}
                        onChange={(e) => updateTimeSlot(dayIndex, slot.id, 'start', e.target.value)}
                        className="w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none"
                      />
                      <span className="text-gray-500">to</span>
                      <input
                        type="text"
                        value={slot.end}
                        onChange={(e) => updateTimeSlot(dayIndex, slot.id, 'end', e.target.value)}
                        className="w-24 px-2 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-[#87CEEB] focus:border-[#87CEEB] outline-none"
                      />
                      <button
                        onClick={() => removeTimeSlot(dayIndex, slot.id)}
                        className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center hover:bg-red-50 hover:border-red-300"
                      >
                        <X className="w-3 h-3 text-gray-600" />
                      </button>
                    </div>
                  ))}
                  <button
                    onClick={() => addTimeSlot(dayIndex)}
                    className="w-6 h-6 rounded-full border border-gray-300 flex items-center justify-center hover:bg-gray-50"
                  >
                    <Plus className="w-4 h-4 text-gray-600" />
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Date-specific hours */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Date-specific hours</label>
            <p className="text-sm text-gray-600">Specify date-based exceptions to your weekly availability</p>
          </div>
          <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors text-sm font-medium">
            + Add exceptions
          </button>
        </div>
        <p className="text-gray-600 text-sm">No active exceptions</p>
      </div>
    </div>
  );
}


