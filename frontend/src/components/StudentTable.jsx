import { useState } from 'react';
import { theme } from '../theme/styles';

function StudentTable({ students, onUpdate, onDelete }) {
  const [editingId, setEditingId] = useState(null);
  const [editData, setEditData] = useState({
    indexNo: '',
    name: '',
    subjects: []
  });
  const [saving, setSaving] = useState(false);

  const startEdit = (student) => {
    setEditingId(student._id);
    setEditData({
      indexNo: student.indexNo ?? '',
      name: student.name ?? '',
      subjects: (student.subjects || []).map((sub) => ({
        _id: sub._id,
        subjectName: sub.subjectName ?? '',
        marks: sub.marks ?? 0,
        maxMarks: sub.maxMarks ?? 100
      }))
    });
  };

  const cancelEdit = () => {
    setEditingId(null);
    setEditData({ indexNo: '', name: '', subjects: [] });
  };

  const handleFieldChange = (e) => {
    const { name, value } = e.target;
    setEditData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubjectChange = (index, field, value) => {
    setEditData((prev) => {
      const updatedSubjects = prev.subjects.map((sub, idx) =>
        idx === index ? { ...sub, [field]: value } : sub
      );
      return { ...prev, subjects: updatedSubjects };
    });
  };

  const handleSaveEdit = async (id) => {
    setSaving(true);
    try {
      await onUpdate(id, {
        indexNo: editData.indexNo,
        name: editData.name,
        subjects: editData.subjects.map((sub) => ({
          _id: sub._id,
          subjectName: sub.subjectName,
          marks: Number(sub.marks),
          maxMarks: Number(sub.maxMarks)
        }))
      });
      setEditingId(null);
    } finally {
      setSaving(false);
    }
  };

  const getTotals = (subjects = []) => {
    const obtained = subjects.reduce((sum, sub) => sum + Number(sub.marks || 0), 0);
    const max = subjects.reduce((sum, sub) => sum + Number(sub.maxMarks || 100), 0);
    const percentage = max > 0 ? ((obtained / max) * 100).toFixed(2) : '0.00';

    return { obtained, max, percentage };
  };

  return (
    <table
      border="1"
      cellPadding="10"
      style={{
        width: '100%',
        borderCollapse: 'collapse',
        borderColor: '#e5e7eb',
        textAlign: 'left'
      }}
    >
      <thead style={{ backgroundColor: '#f1f5f9' }}>
        <tr>
          <th>Index No</th>
          <th>Student Name</th>
          <th>Subjects & Marks</th>
          <th>Total (Obtained / Max)</th>
          <th>Percentage</th>
          <th>Action</th>
        </tr>
      </thead>
      <tbody>
        {students.length === 0 ? (
          <tr>
            <td colSpan="6" style={{ textAlign: 'center', color: '#6b7280' }}>
              No records in MongoDB yet. Add one above.
            </td>
          </tr>
        ) : (
          students.map((student) => {
            const isEditing = editingId === student._id;
            const activeSubjects = isEditing ? editData.subjects : student.subjects;
            const { obtained, max, percentage } = getTotals(activeSubjects);

            return (
              <tr key={student._id}>
                <td>
                  {isEditing ? (
                    <input
                      type="text"
                      name="indexNo"
                      value={editData.indexNo ?? ''}
                      onChange={handleFieldChange}
                      style={{ ...theme.input, width: '90px', padding: '5px' }}
                    />
                  ) : (
                    <strong>{student.indexNo}</strong>
                  )}
                </td>

                <td>
                  {isEditing ? (
                    <input
                      type="text"
                      name="name"
                      value={editData.name ?? ''}
                      onChange={handleFieldChange}
                      style={{ ...theme.input, width: '140px', padding: '5px' }}
                    />
                  ) : (
                    student.name
                  )}
                </td>

                <td>
                  {isEditing ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      {editData.subjects.map((sub, idx) => (
                        <div key={sub._id || idx} style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          <input
                            type="text"
                            placeholder="Subject"
                            value={sub.subjectName ?? ''}
                            onChange={(e) => handleSubjectChange(idx, 'subjectName', e.target.value)}
                            style={{ ...theme.input, width: '110px', padding: '4px 6px' }}
                          />
                          <input
                            type="number"
                            placeholder="Marks"
                            min="0"
                            value={sub.marks ?? ''}
                            onChange={(e) => handleSubjectChange(idx, 'marks', e.target.value)}
                            style={{ ...theme.input, width: '75px', padding: '4px 6px' }}
                          />
                          <input
                            type="number"
                            placeholder="Max"
                            min="1"
                            value={sub.maxMarks ?? ''}
                            onChange={(e) => handleSubjectChange(idx, 'maxMarks', e.target.value)}
                            style={{ ...theme.input, width: '75px', padding: '4px 6px' }}
                          />
                        </div>
                      ))}
                    </div>
                  ) : (
                    student.subjects?.map((sub) => (
                      <span key={sub._id || sub.subjectName} style={theme.badge}>
                        {sub.subjectName}: <strong>{sub.marks}/{sub.maxMarks || 100}</strong>
                      </span>
                    ))
                  )}
                </td>

                <td>
                  <strong>{obtained} / {max}</strong>
                </td>

                <td>
                  <strong>{percentage}%</strong>
                </td>

                <td>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    {isEditing ? (
                      <>
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() => handleSaveEdit(student._id)}
                          style={{ ...theme.primaryBtn, padding: '5px 10px' }}
                        >
                          {saving ? 'Saving...' : 'Save'}
                        </button>
                        <button
                          type="button"
                          onClick={cancelEdit}
                          style={{
                            padding: '5px 10px',
                            backgroundColor: '#e5e7eb',
                            color: '#1f2937',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          onClick={() => startEdit(student)}
                          style={{
                            padding: '5px 10px',
                            backgroundColor: '#dbeafe',
                            color: '#1e40af',
                            border: '1px solid #93c5fd',
                            borderRadius: '4px',
                            cursor: 'pointer'
                          }}
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => onDelete(student._id)}
                          style={theme.deleteBtn}
                        >
                          Delete
                        </button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            );
          })
        )}
      </tbody>
    </table>
  );
}

export default StudentTable;