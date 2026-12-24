import { useRouter } from 'expo-router';
import { Wardrobe } from '../../rooms/Wardrobe';
import { useBar } from '../../ui/Bar';
import { Btn, Icon } from '../../ui/kit';
import { Room, useCloseWhenAway } from '../../ui/Room';
import { At, useStage } from '../../ui/stage';

export default function WearScreen() {
  const { phone } = useBar(), { top } = useStage(), router = useRouter();
  useCloseWhenAway('/wear');
  return (
    <Room at="/wear">
      <Wardrobe />
      {phone && <At x={10} y={top} z={12}><Btn label="Về phòng khách" w={50} onPress={() => (router.canGoBack() ? router.back() : router.replace('/'))}><Icon name="back" size={26} /></Btn></At>}
    </Room>
  );
}
