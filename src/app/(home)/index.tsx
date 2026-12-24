import { usePathname } from 'expo-router';
import { Home } from '../../rooms/Home';
import { Room } from '../../ui/Room';

export default function HomeScreen() { return <Room at="/"><Home covered={usePathname() !== '/'} /></Room>; }
