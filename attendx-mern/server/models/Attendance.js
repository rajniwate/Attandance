const mongoose = require('mongoose');

const attendanceSchema = new mongoose.Schema({
  employee_id: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: String, required: true }, // Format YYYY-MM-DD
  check_in: { type: Date },
  check_out: { type: Date },
  working_hours: { type: Number, default: 0 },
  status: { type: String, enum: ['Present', 'Absent', 'Late'], default: 'Absent' }
});

module.exports = mongoose.model('Attendance', attendanceSchema);
