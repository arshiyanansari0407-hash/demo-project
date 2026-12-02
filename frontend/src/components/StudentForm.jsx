import { theme } from '../theme/styles';

function StudentForm({ form, onChange, onSubmit, loading }) {
  return (
    <form onSubmit={onSubmit} style={theme.card}>
      <div style={theme.formRow}>
        <input
          type="text"
          name="indexNo"
          placeholder="Index No (e.g. STU-101)"
          value={form.indexNo}
          onChange={onChange}
          required
          style={theme.input}
        />
        <input
          type="text"
          name="name"
          placeholder="Student Name"
          value={form.name}
          onChange={onChange}
          required
          style={theme.input}
        />
        <input
          type="text"
          name="subjectName"
          placeholder="Subject (e.g. Math)"
          value={form.subjectName}
          onChange={onChange}
          required
          style={theme.input}
        />
        <input
          type="number"
          name="marks"
          placeholder="Marks"
          min="0"
          value={form.marks}
          onChange={onChange}
          required
          style={{ ...theme.input, maxWidth: '120px' }}
        />
        <input
          type="number"
          name="maxmarks"
          placeholder="Total Marks (e.g. 100"
          min="1"
          value={form.maxmarks ?? ''}
          onChange={onChange}
          required
          style={{ ...theme.input, maxWidth: '135px' }}
        />
        <button type="submit" disabled={loading} style={theme.primaryBtn}>
          {loading ? 'Saving...' : 'Save Record'}
        </button>
      </div>
    </form>
  );
}

export default StudentForm;