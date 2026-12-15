import { useApp } from '../context/AppContext.jsx';
import SubjectCard from '../components/SubjectCard.jsx';
import { PageHeader } from '../components/UI.jsx';

export default function SubjectsPage() {
  const { subjects } = useApp();
  return (<><PageHeader title="My Subjects" subtitle="Everything organized by syllabus." /><div className="grid-4">{subjects.map((s) => <SubjectCard key={s.id} s={s} />)}</div></>);
}
