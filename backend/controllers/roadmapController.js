import pool from '../config/db.js';

export const getRoadmapProgress = async (req, res) => {
  const userId = req.user.id;
  try {
    const [rows] = await pool.query(
      'SELECT track_id, completed_days, selected_day FROM user_roadmaps WHERE user_id = ?',
      [userId]
    );

    const tracks = {};
    for (const row of rows) {
      let days = [];
      try {
        days = typeof row.completed_days === 'string'
          ? JSON.parse(row.completed_days)
          : row.completed_days || [];
      } catch {
        days = [];
      }
      tracks[row.track_id] = {
        completedDays: days,
        selectedDay: Number(row.selected_day) || 1
      };
    }

    res.status(200).json({ tracks });
  } catch (error) {
    res.status(500).json({ message: 'Failed to load roadmap progress.', error: error.message });
  }
};

export const saveRoadmapProgress = async (req, res) => {
  const userId = req.user.id;
  const { trackId, completedDays, selectedDay, dayCompletedJustNow } = req.body;

  if (!trackId) {
    return res.status(400).json({ message: 'trackId is required.' });
  }

  try {
    await pool.query(
      `INSERT INTO user_roadmaps (user_id, track_id, completed_days, selected_day)
       VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE
         completed_days = VALUES(completed_days),
         selected_day = VALUES(selected_day)`,
      [userId, trackId, JSON.stringify(completedDays || []), Number(selectedDay) || 1]
    );

    let xpAwarded = 0;
    if (dayCompletedJustNow) {
      xpAwarded = 15;
      const daysMap = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
      const todayName = daysMap[new Date().getDay()];

      await pool.query(
        `INSERT INTO user_activity_logs (user_id, day_name, minutes_spent, tasks_completed, xp_earned)
         VALUES (?, ?, 15, 1, ?)
         ON DUPLICATE KEY UPDATE
           minutes_spent = minutes_spent + 15,
           tasks_completed = tasks_completed + 1,
           xp_earned = xp_earned + VALUES(xp_earned)`,
        [userId, todayName, xpAwarded]
      );
    }

    res.status(200).json({ message: 'Roadmap synced with MySQL.', xpAwarded });
  } catch (error) {
    res.status(500).json({ message: 'Failed to save roadmap progress.', error: error.message });
  }
};