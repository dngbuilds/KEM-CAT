import { MORE } from './morePrizes.ts';

/**
 * 500 món quà của ông già Noel: id và tên để Kem đọc lên.
 * id có dấu "_" là đồ mặc được trong tủ, "food_" là món ăn, còn lại vẽ ở art/prizes.ts.
 * 400 món sau nằm ở morePrizes.ts.
 */
export const PRIZE_NAMES: Record<string, string> = {
  // Xe cộ
  car: 'xe ô tô', bus: 'xe buýt', train: 'tàu hỏa', plane: 'máy bay', rocket: 'tên lửa', boat: 'thuyền buồm', bike: 'xe đạp', heli: 'trực thăng', fire: 'xe cứu hỏa',
  // Thú bông
  bunny: 'thỏ bông', elephant: 'chú voi con', dino: 'khủng long', penguin: 'chim cánh cụt', frog: 'chú ếch xanh', turtle: 'chú rùa con', lion: 'sư tử con', puppy: 'chú cún con', chick: 'chú gà con', whale: 'cá voi xanh', butterfly: 'bươm bướm', ladybug: 'con bọ rùa', piggy: 'heo đất', panda: 'gấu trúc', unicorn: 'ngựa một sừng',
  // Đồ chơi
  ball: 'quả bóng', top: 'con quay', kite: 'con diều', drum: 'cái trống', piano: 'đàn pi a nô', guitar: 'đàn ghi ta', horn: 'cái kèn', blocks: 'bộ xếp hình', robot: 'người máy', doll: 'búp bê', horse: 'ngựa gỗ', rolypoly: 'con lật đật', balloon: 'bóng bay', house: 'nhà búp bê', bucket: 'xô cát',
  // Bánh kẹo
  lolly: 'kẹo mút', donut: 'bánh vòng', cake: 'bánh sinh nhật', cupcake: 'bánh kem nhỏ', ginger: 'bánh gừng', cane: 'cây kẹo gậy', choco: 'thanh sô cô la', strawberry: 'quả dâu tây', apple: 'quả táo',
  // Điều kỳ diệu
  star: 'ngôi sao vàng', gem: 'viên kim cương', ring: 'chiếc nhẫn', rainbow: 'cầu vồng', moon: 'mặt trăng', snowman: 'người tuyết', tree: 'cây thông', bell: 'chuông vàng', globe: 'quả cầu tuyết', crayon: 'hộp bút màu', trophy: 'cúp vàng', chest: 'rương kho báu', clock: 'đồng hồ báo thức',
  // Món ăn
  food_kem: 'cây kem', food_melon: 'miếng dưa hấu', food_chuoi: 'quả chuối', food_nho: 'quả nho',
  // Mặc được cho Kem
  hat_crown: 'vương miện', hat_tiara: 'vương miện băng', hat_tho: 'tai thỏ', hat_kylan: 'sừng kỳ lân', hat_party: 'mũ sinh nhật', hat_tainghe: 'tai nghe mèo', hat_santa: 'mũ Noel', hat_vanh: 'mũ rộng vành',
  dress_princess: 'đầm công chúa', dress_ice: 'đầm băng giá', dress_rainbow: 'đầm cầu vồng', dress_huong: 'đầm hướng dương', dress_buom: 'đầm bướm tím', dress_phaovit: 'phao vịt', dress_hoabien: 'váy hoa biển',
  shoes_thuytinh: 'giày thủy tinh', shoes_patin: 'giày trượt', shoes_ung: 'đôi ủng vàng', glass_heart: 'kính trái tim', glass_star: 'kính ngôi sao',
  hand_dua: 'đũa phép', hand_gau: 'gấu bông', hand_hoa: 'bó hoa', hand_micro: 'cái mi crô', hand_o: 'cái ô xinh',
  hand_tuitimdo: 'túi trái tim', hand_tuidautay: 'túi dâu tây', hand_tuimeo: 'túi mèo', hand_tuitho: 'túi thỏ', hand_tuicauvong: 'túi cầu vồng',
  back_bfly: 'cánh bướm', back_tien: 'cánh tiên', back_angel: 'cánh thiên thần', back_cape: 'áo choàng', back_vansong: 'ván lướt sóng',
  ...Object.fromEntries(MORE.map((m) => [m.id, m.name])),
};
export const PRIZE_IDS = Object.keys(PRIZE_NAMES);
/** Món hiếm: hộp vàng, pháo hoa nhiều hơn. */
export const RARE = ['gem', 'chest', 'trophy', 'unicorn', 'rainbow', 'star', 'hat_crown', 'dress_princess', 'dress_ice', 'hand_dua', 'back_tien', 'shoes_thuytinh',
  'racing-car', 'passenger-ship', 'flying-saucer', 'phoenix-bird', 'dragon', 'ringed-planet', 'shooting-star', 'mirror-ball', 'crystal-ball', 'ferris-wheel', 'roller-coaster', 'shortcake', 'violin', 't-rex', 'peacock', 'castle', 'circus-tent', 'carousel-horse', 'fountain', '1st-place-medal', 'sparkling-heart', 'princess', 'baby-angel', 'snowflake'];
