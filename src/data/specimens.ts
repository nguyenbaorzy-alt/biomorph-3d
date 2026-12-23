import {
  AnatomicalPartMeta,
  BuiltinSpecimenId,
  LayerState,
  OrganSystemMeta,
  SpecimenDefinition,
} from '../types/anatomy';

export const ORGAN_SYSTEMS: OrganSystemMeta[] = [
  {
    id: 'integument',
    name: 'Da & Hình thể ngoài',
    latinName: 'Systema integumentarium',
    color: '#d9b39b',
    description: 'Lớp bao bọc bề mặt ngoài (da, lông, vảy) có thể làm mờ hoặc bóc tách riêng.',
  },
  {
    id: 'skeletal',
    name: 'Hệ Xương',
    latinName: 'Systema skeletale',
    color: '#e8dec8',
    description: 'Khung xương nâng đỡ cấu trúc, bảo vệ tạng và điểm bám đòn bẩy cơ học.',
  },
  {
    id: 'connective',
    name: 'Sụn, Dây chằng & Mạc',
    latinName: 'Systema articulare et fascia',
    color: '#9ec4b8',
    description: 'Sụn khớp, dây chằng, bao khớp và mô liên kết nâng đỡ.',
  },
  {
    id: 'muscular',
    name: 'Hệ Cơ vân',
    latinName: 'Systema musculare',
    color: '#b84349',
    description: 'Các nhóm cơ vân tạo lực kéo, tư thế vận động và che phủ khung xương.',
  },
  {
    id: 'cardiac',
    name: 'Tim, Van tim & Cơ nhú',
    latinName: 'Cor et Valvae cordis',
    color: '#d61f38',
    description: 'Tâm thất, tâm nhĩ, 4 van tim (hai lá, ba lá, ĐMC, ĐMP) và các cơ nhú.',
  },
  {
    id: 'arterial',
    name: 'Hệ Động mạch',
    latinName: 'Systema arteriale',
    color: '#e63946',
    description: 'Động mạch chủ, động mạch vành, động mạch phổi và mạng nhánh cấp máu.',
  },
  {
    id: 'venous',
    name: 'Hệ Tĩnh mạch',
    latinName: 'Systema venosum',
    color: '#3b74b8',
    description: 'Tĩnh mạch chủ trên/dưới, tĩnh mạch phổi và hệ tĩnh mạch dẫn lưu.',
  },
  {
    id: 'respiratory',
    name: 'Phổi, Khí quản & Phế quản',
    latinName: 'Systema respiratorium',
    color: '#e3969e',
    description: 'Nhu mô phổi trái/phải, khí quản và cây phế quản phân thùy.',
  },
  {
    id: 'digestive',
    name: 'Gan, Dạ dày & Tiêu hóa',
    latinName: 'Systema digestorium',
    color: '#c97e63',
    description: 'Gan, đường mật, thực quản, dạ dày, tụy và ống ruột.',
  },
  {
    id: 'urinary',
    name: 'Hệ Tiết niệu',
    latinName: 'Systema urinarium',
    color: '#b56e57',
    description: 'Thận trái/phải, niệu quản, bàng quang và niệu đạo.',
  },
  {
    id: 'nervous',
    name: 'Não bộ, Tủy sống & Giác quan',
    latinName: 'Systema nervosum et sensuum',
    color: '#e5b842',
    description: 'Đại não, tiểu não, 4 não thất, tủy sống, dây thần kinh và giác quan.',
  },
  {
    id: 'endocrine_repro',
    name: 'Bạch huyết, Nội tiết & Sinh dục',
    latinName: 'Systema lymphoideum, endocrinum et genitale',
    color: '#95b48c',
    description: 'Tuyến nội tiết, hạch/mạch bạch huyết và cơ quan sinh sản.',
  },
  {
    id: 'custom',
    name: 'Thành phần ngoài',
    latinName: 'Imported Mesh',
    color: '#6ec1e4',
    description: 'Các khối lưới nạp từ tệp .glb/.gltf bên ngoài.',
  },
];

export const DEFAULT_LAYER_STATE = (): LayerState => ({
  integument: { visible: true, opacity: 0.2 },
  skeletal: { visible: true, opacity: 1 },
  connective: { visible: true, opacity: 0.9 },
  muscular: { visible: true, opacity: 0.36 },
  cardiac: { visible: true, opacity: 1 },
  arterial: { visible: true, opacity: 0.95 },
  venous: { visible: true, opacity: 0.92 },
  respiratory: { visible: true, opacity: 0.85 },
  digestive: { visible: true, opacity: 0.9 },
  urinary: { visible: true, opacity: 1 },
  nervous: { visible: true, opacity: 1 },
  endocrine_repro: { visible: true, opacity: 0.95 },
  custom: { visible: true, opacity: 1 },
});

export const HOMOLOGY_LABELS: Record<string, string> = {
  cranium: 'Hộp sọ & Hàm',
  spine: 'Cột sống & Đuôi',
  ribcage: 'Lồng ngực & Xương ức',
  pelvis: 'Đai chậu',
  forelimb: 'Chi trước / Tay / Cánh',
  hindlimb: 'Chi dưới / Chân sau',
  musculature: 'Khối cơ vận động chính',
  heart: 'Tim',
  vascular: 'Hệ mạch lớn',
  respiratory: 'Cơ quan hô hấp',
  digestive: 'Nội tạng tiêu hóa',
  nervous: 'Não bộ & Tủy sống',
  specialized: 'Cấu trúc chuyên biệt loài',
  custom: 'Bộ phận nạp ngoài',
};

const humanSharedParts = (isJuvenile: boolean): Record<string, AnatomicalPartMeta> => ({
  cranium: {
    id: 'cranium',
    homologyGroup: 'cranium',
    name: isJuvenile ? 'Hộp sọ & Thóp (Trẻ em)' : 'Hộp sọ & Xương hàm',
    latinName: 'Cranium et Mandibula',
    system: 'skeletal',
    summary: isJuvenile
      ? 'Hộp sọ có tỷ lệ lớn so với thân (chiếm ~1/4 chiều cao), các khớp sọ còn mềm để não tiếp tục phát triển.'
      : 'Khối xương sọ gồm 22 xương hợp nhất bảo vệ não bộ, hốc mắt và cung cấp điểm bám cho cơ nhai.',
    structureDetails:
      'Gồm vòm sọ (calvaria), nền sọ (basis cranii), xương hàm trên và khớp thái dương - hàm dưới linh hoạt.',
    speciesNotes: isJuvenile
      ? 'Ở người trẻ, xương mặt phát triển chậm hơn hộp sọ não, góc hàm tù hơn và thể tích sọ đạt ~85% người lớn từ sớm.'
      : 'Dáng đứng thẳng giúp lỗ chẩm (foramen magnum) nằm ngay dưới đáy sọ thay vì lùi ra sau như thú 4 chân.',
    pathologyOrVariation:
      'Biến thiên hình thái rõ rệt theo độ tuổi, giới tính (cung mày, ụ chẩm) và chủng tộc nhân trắc.',
    metrics: [
      { label: 'Tỷ lệ Sọ / Thân', value: isJuvenile ? '1 : 4.2' : '1 : 7.5' },
      { label: 'Vị trí lỗ chẩm', value: 'Trung tâm đáy sọ' },
      { label: 'Dung tích sọ', value: isJuvenile ? '~1.050 cm³' : '~1.400 cm³' },
    ],
  },
  spine: {
    id: 'spine',
    homologyGroup: 'spine',
    name: 'Cột sống cong chữ S',
    latinName: 'Columna vertebralis',
    system: 'skeletal',
    summary:
      'Trục nâng đỡ trung tâm gồm 33-34 đốt sống tạo 4 đoạn cong sinh lý giúp phân tán xung lực khi đi bằng hai chân.',
    structureDetails:
      'Chia thành 7 đốt cổ, 12 đốt ngực, 5 đốt thắt lưng, 5 đốt cùng hợp nhất và 4-5 đốt cụt.',
    speciesNotes:
      'Độ cong thắt lưng (lordosis) là đặc trưng tiến hóa của người để giữ trọng tâm thẳng hàng trên khớp háng.',
    pathologyOrVariation:
      'Có thể quan sát biến dạng vẹo cột sống (scoliosis) hoặc gù lưng thông qua thanh trượt biến hình.',
    metrics: [
      { label: 'Số đốt sống', value: '33 đốt (24 rời)' },
      { label: 'Độ cong sinh lý', value: '4 đoạn chữ S' },
      { label: 'Trục chịu tải', value: 'Thẳng đứng' },
    ],
  },
  ribcage: {
    id: 'ribcage',
    homologyGroup: 'ribcage',
    name: 'Lồng ngực & Xương ức',
    latinName: 'Cavea thoracis',
    system: 'skeletal',
    summary:
      '12 đôi xương sườn cong ôm lấy tim và phổi, kết nối phía trước vào xương ức qua sụn sườn đàn hồi.',
    structureDetails:
      'Dạng dẹt trước - sau ở người (rộng theo chiều ngang) khác với lồng ngực hẹp ngang, sâu trước sau ở thú chạy 4 chân.',
    speciesNotes: isJuvenile
      ? 'Xương sườn ở trẻ nằm ngang hơn, khiến nhịp thở phụ thuộc nhiều vào cơ hoành.'
      : 'Xương sườn dốc xuống dưới tạo cơ chế "quai xô" giúp mở rộng thể tích ngực đa chiều khi hít vào.',
    pathologyOrVariation: 'Biến thể lồng ngực hình phễu hoặc ngực ức gà thay đổi độ lồi xương ức.',
    metrics: [
      { label: 'Số đôi xương sườn', value: '12 đôi' },
      { label: 'Hình thái mặt cắt', value: 'Rộng ngang' },
      { label: 'Xương ức', value: 'Dẹt (không có mào)' },
    ],
  },
  pelvis: {
    id: 'pelvis',
    homologyGroup: 'pelvis',
    name: 'Đai chậu hình chậu rộng',
    latinName: 'Cingulum pelvicum',
    system: 'skeletal',
    summary:
      'Vòng xương vững chắc truyền toàn bộ trọng lực thân trên xuống hai chi dưới và nâng đỡ tạng chậu.',
    structureDetails:
      'Hợp thành từ xương cánh chậu (ilium) mở rộng, xương ngồi, xương mu và xương cùng.',
    speciesNotes:
      'Xương chậu người ngắn và loe rộng như lòng chảo để tối ưu cơ mông giữ thăng bằng khi bước một chân.',
    pathologyOrVariation:
      'Khác biệt giới tính rất rõ ở góc dưới xương mu (90–100° ở nữ, 70–75° ở nam) và đường kính eo chậu.',
    metrics: [
      { label: 'Góc khớp háng', value: 'Chịu tải dọc' },
      { label: 'Hình thái cánh chậu', value: 'Ngắn & loe rộng' },
      { label: 'Độ mở eo chậu', value: isJuvenile ? 'Đang cốt hóa' : 'Hoàn thiện' },
    ],
  },
  forelimb: {
    id: 'forelimb',
    homologyGroup: 'forelimb',
    name: 'Chi trên (Cánh tay - Bàn tay)',
    latinName: 'Membrum superius',
    system: 'skeletal',
    summary:
      'Chi trước được giải phóng hoàn toàn khỏi chức năng nâng trọng lượng, tối ưu cho xoay sấp-ngửa và cầm nắm tinh vi.',
    structureDetails:
      'Xương đòn chữ S, xương bả vai, xương cánh tay, xương quay/trụ xoay chéo nhau và 27 xương bàn tay.',
    speciesNotes:
      'Sự hiện diện của xương đòn hoàn chỉnh cho phép khớp vai xoay biên độ gần 360°, điều chó không có.',
    pathologyOrVariation: 'Tỷ lệ sải tay xấp xỉ chiều cao cơ thể ở người trưởng thành.',
    metrics: [
      { label: 'Xương đòn', value: 'Phát triển đầy đủ' },
      { label: 'Biên độ khớp vai', value: '~180° nâng / xoay' },
      { label: 'Ngón cái', value: 'Đối chiếu linh hoạt' },
    ],
  },
  hindlimb: {
    id: 'hindlimb',
    homologyGroup: 'hindlimb',
    name: 'Chi dưới (Đùi - Cẳng - Bàn chân)',
    latinName: 'Membrum inferius',
    system: 'skeletal',
    summary:
      'Hệ thống trụ đỡ dài và khỏe nhất cơ thể, xương đùi hướng chéo vào trong (góc Q) để đưa bàn chân về trục trọng tâm.',
    structureDetails:
      'Gồm xương đùi, xương bánh chè, xương chày - mác và vòm bàn chân đàn hồi kiểu bàn chân áp đất (plantigrade).',
    speciesNotes:
      'Tỷ lệ chi dưới / thân trên ở trẻ nhỏ thấp hơn nhiều so với người trưởng thành do sụn tăng trưởng xương đùi phát triển mạnh ở tuổi dậy thì.',
    pathologyOrVariation: 'Biến thể chân vòng kiềng (varus) hoặc chữ X (valgus) tại khớp gối.',
    metrics: [
      { label: 'Kiểu tiếp đất', value: 'Plantigrade (cả bàn)' },
      { label: 'Tỷ lệ chi dưới', value: isJuvenile ? '~38% chiều cao' : '~50% chiều cao' },
      { label: 'Xương dài nhất', value: 'Femur (Xương đùi)' },
    ],
  },
  musculature: {
    id: 'musculature',
    homologyGroup: 'musculature',
    name: 'Hệ cơ vân bề mặt & cơ thân',
    latinName: 'Musculi skeleti',
    system: 'muscular',
    summary:
      'Các bó cơ bám gân bao phủ khung xương: cơ ngực lớn, cơ thẳng bụng, cơ delta, cơ tứ đầu đùi và cơ lưng rộng.',
    structureDetails:
      'Sợi cơ vân co rút theo tín hiệu thần kinh vận động, có thể tăng tiết diện sinh lý (hypertrophy) theo vận động.',
    speciesNotes:
      'Cơ mông lớn (gluteus maximus) và cơ bắp chân (gastrocnemius) phát triển vượt trội ở người để giữ thẳng thân khi đi đứng.',
    pathologyOrVariation:
      'Thanh trượt "Khối lượng cơ" mô phỏng sự thay đổi thể trạng từ gầy đến vận động viên.',
    metrics: [
      { label: 'Tỷ trọng cơ thể', value: isJuvenile ? '~25–30%' : '~38–45%' },
      { label: 'Số cơ vân', value: '> 600 cơ' },
      { label: 'Độ trong suốt lớp', value: 'Điều chỉnh được 0-100%' },
    ],
  },
  heart: {
    id: 'heart',
    homologyGroup: 'heart',
    name: 'Tim 4 buồng',
    latinName: 'Cor',
    system: 'cardiac',
    summary:
      'Bơm cơ rỗng 4 buồng nằm chếch sang trái trong trung thất, tách biệt hoàn toàn máu giàu oxy và máu nghèo oxy.',
    structureDetails:
      'Gồm 2 tâm nhĩ nhận máu và 2 tâm thất bơm máu; thành tâm thất trái dày gấp 3 lần tâm thất phải để tạo áp lực hệ thống.',
    speciesNotes: isJuvenile
      ? 'Trẻ em có tần số tim nghỉ cao hơn (90–120 nhịp/phút) và trục tim nằm ngang hơn so với người trưởng thành.'
      : 'Nhịp tim nghỉ trung bình 60–80 nhịp/phút, cung lượng tim khoảng 5 lít/phút.',
    pathologyOrVariation:
      'Thanh trượt "Phì đại cơ tim" cho phép quan sát biến đổi thể tích thất trái trong bệnh lý tăng huyết áp.',
    metrics: [
      { label: 'Cấu trúc buồng', value: '4 buồng kín' },
      { label: 'Nhịp sinh lý mô phỏng', value: isJuvenile ? '105 bpm' : '72 bpm' },
      { label: 'Hướng trục tim', value: 'Lệch trái dưới' },
    ],
  },
  vascular: {
    id: 'vascular',
    homologyGroup: 'vascular',
    name: 'Cung động mạch chủ & Mạch lớn',
    latinName: 'Arcus aortae et Venae cavae',
    system: 'arterial',
    summary:
      'Động mạch chủ uốn vòng sang trái cấp máu lên não (động mạch cảnh) và chi trên trước khi đi xuống thân dưới.',
    structureDetails:
      'Song hành với hệ tĩnh mạch chủ trên/dưới dẫn máu về tâm nhĩ phải và vòng tuần hoàn phổi.',
    speciesNotes:
      'Cung động mạch chủ uốn sang trái là đặc trưng lớp Thú (Mammalia), đối lập với hướng uốn sang phải ở Chim.',
    pathologyOrVariation: 'Xơ vữa hoặc phình động mạch chủ bụng là biến đổi bệnh lý thường gặp.',
    metrics: [
      { label: 'Hướng cung chủ', value: 'Quay sang trái' },
      { label: 'Áp lực tâm thu', value: isJuvenile ? '~95 mmHg' : '~120 mmHg' },
      { label: 'Nhánh chính', value: 'Cảnh, Dưới đòn, Chủ bụng' },
    ],
  },
  respiratory: {
    id: 'respiratory',
    homologyGroup: 'respiratory',
    name: 'Phổi hai bên & Khí quản',
    latinName: 'Pulmones et Trachea',
    system: 'respiratory',
    summary:
      'Phổi phải có 3 thùy, phổi trái có 2 thùy (nhường khuyết tim), thực hiện trao đổi khí qua hàng trăm triệu phế nang.',
    structureDetails:
      'Khí quản có các vòng sụn hình chữ C chia thành hai phế quản gốc đi vào rốn phổi, nở ra nhờ cơ hoành hạ xuống.',
    speciesNotes:
      'Khác với phổi cứng và túi khí một chiều ở chim, phổi người giãn nở hai chiều trong khoang màng phổi kín.',
    pathologyOrVariation:
      'Dung tích sống thay đổi rõ theo tuổi, chiều cao và chỉ số luyện tập hô hấp.',
    metrics: [
      { label: 'Phân thùy', value: 'Phải 3 / Trái 2' },
      { label: 'Cơ chế thông khí', value: 'Áp suất âm + Cơ hoành' },
      { label: 'Tần số thở', value: isJuvenile ? '22–28 lần/phút' : '14–18 lần/phút' },
    ],
  },
  digestive: {
    id: 'digestive',
    homologyGroup: 'digestive',
    name: 'Gan, Dạ dày & Hệ tiêu hóa',
    latinName: 'Hepar, Gaster et Intestinum',
    system: 'digestive',
    summary:
      'Gan nằm dưới vòm hoành phải thực hiện chuyển hóa và giải độc; dạ dày chữ J ở hạ sườn trái nối xuống khối ruột.',
    structureDetails:
      'Dạ dày đơn tiêu hóa hóa học-cơ học, tiếp theo là ruột non hấp thu dưỡng chất và khung đại tràng.',
    speciesNotes:
      'Người có chiều dài ruột trung gian của loài ăn tạp, không có diều/mề như chim hay dạ dày chuyên hóa ăn thịt ngắn.',
    pathologyOrVariation: 'Tỷ lệ gan chiếm phần khoang bụng lớn hơn tương đối ở trẻ nhỏ.',
    metrics: [
      { label: 'Loại dạ dày', value: 'Dạ dày đơn (Monogastric)' },
      { label: 'Vị trí gan', value: 'Hạ sườn phải' },
      { label: 'Thể tích tạng', value: isJuvenile ? 'Tương đối lớn' : 'Cân đối' },
    ],
  },
  nervous: {
    id: 'nervous',
    homologyGroup: 'nervous',
    name: 'Não bộ, Tủy sống & Dây thần kinh',
    latinName: 'Encephalon et Medulla spinalis',
    system: 'nervous',
    summary:
      'Đại não có vỏ não gấp nếp dày đặc (gyri/sulci), nối qua thân não xuống tủy sống và mạng dây thần kinh chi phối.',
    structureDetails:
      'Hai bán cầu đại não, tiểu não điều phối thăng bằng phía sau và bó dây thần kinh cổ - cánh tay - tọa.',
    speciesNotes:
      'Hệ số não hóa (EQ) cao nhất trong động vật có xương sống, vùng vỏ trán phát triển vượt trội.',
    pathologyOrVariation: 'Kích thước hộp sọ và mức độ phát triển myelin tăng nhanh trong những năm đầu đời.',
    metrics: [
      { label: 'Khối lượng não', value: isJuvenile ? '~1.100 g' : '~1.350–1.400 g' },
      { label: 'Nếp nhăn vỏ não', value: 'Rất dày đặc (Gyrencephalic)' },
      { label: 'Chiều dài tủy', value: 'Tới đốt L1–L2' },
    ],
  },
});

export const SPECIMENS: Record<BuiltinSpecimenId, SpecimenDefinition> = {
  human_atlas: {
    id: 'human_atlas',
    name: 'Người trưởng thành — BodyParts3D (2.234 bộ phận)',
    scientificName: 'Homo sapiens · BodyParts3D 4.0 (CC BY 4.0)',
    category: 'human',
    badge: 'Người · Scan y khoa thật',
    description:
      'Bộ giải phẫu người trưởng thành đầy đủ từ dữ liệu BodyParts3D (ashemag/human-atlas) gồm 2.234 lưới cấu trúc giải phẫu tách rời, 15 hệ cơ quan và 2,29 triệu tam giác.',
    morphologySummary:
      '2.234 lưới chọn riêng · 15 hệ giải phẫu · Dữ liệu y khoa BodyParts3D 4.0.',
    morphParams: [
      {
        id: 'uniformScale',
        label: 'Tỷ lệ hiển thị',
        min: 0.7,
        max: 1.35,
        step: 0.02,
        defaultValue: 1.0,
        unit: 'x',
        description: 'Điều chỉnh tỷ lệ phóng đại tổng thể của mô hình BodyParts3D trên bàn giải phẫu.',
      },
    ],
    parts: humanSharedParts(false),
    defaultCamera: {
      position: [1.4, 1.05, 3.3],
      target: [0, 0.86, 0],
    },
    supineCamera: {
      position: [1.45, 2.0, 1.35],
      target: [0, 0.92, -0.04],
    },
  },

  human_juvenile: {
    id: 'human_juvenile',
    name: 'Người — Biến thể Trẻ em',
    scientificName: 'Homo sapiens — Juvenilis',
    category: 'human',
    badge: 'Người · Biến thể phát triển',
    description:
      'Biến thể hình thái trẻ em minh họa sự khác biệt tỷ lệ giải phẫu thực sự (không chỉ thu nhỏ đều): đầu lớn, chi ngắn, lồng ngực tròn và nhịp tim nhanh.',
    morphologySummary:
      'Tỷ lệ đầu/thân 1:4.2 · Xương sườn ngang · Chi dưới ngắn · Gan và tuyến ức tương đối lớn.',
    morphParams: [
      {
        id: 'uniformScale',
        label: 'Tỷ lệ độ tuổi / kích thước',
        min: 0.72,
        max: 1.32,
        step: 0.02,
        defaultValue: 1.0,
        unit: 'x',
        description: 'Điều chỉnh kích thước tổng thể mẫu trẻ em BodyParts3D biến đổi hình thái nhi khoa.',
      },
    ],
    parts: humanSharedParts(true),
    defaultCamera: {
      position: [1.55, 0.95, 2.55],
      target: [0, 0.62, 0],
    },
    supineCamera: {
      position: [1.25, 1.85, 1.15],
      target: [0, 0.9, -0.02],
    },
  },

  vet_dog: {
    id: 'vet_dog',
    name: 'Chó — Vet-Atlas (CT Scan & Écorché)',
    scientificName: 'Canis lupus familiaris · Vet-Atlas',
    category: 'animal',
    badge: 'Động vật · Thú y CT Scan',
    description:
      'Mô hình 3D giải phẫu chó thật từ dự án Ketbome/vet-atlas gồm 4 lớp .glb (da, cơ vân có sớ cơ GLSL, nội tạng, xương CT scan) và 100 cấu trúc chuẩn danh pháp NAV.',
    morphologySummary:
      '100 cấu trúc NAV · Lưới CT Scan & Écorché · Sớ cơ vân & bệnh lý thú y.',
    morphParams: [
      {
        id: 'uniformScale',
        label: 'Tỷ lệ mẫu vật',
        min: 0.7,
        max: 1.4,
        step: 0.02,
        defaultValue: 1.0,
        unit: 'x',
        description: 'Điều chỉnh kích thước tổng thể mẫu chó trên bàn giải phẫu.',
      },
    ],
    parts: {},
    defaultCamera: {
      position: [1.65, 0.9, 1.85],
      target: [0, 0.42, 0],
    },
    supineCamera: {
      position: [1.25, 1.85, 1.15],
      target: [0, 0.88, 0],
    },
  },

  vet_cat: {
    id: 'vet_cat',
    name: 'Mèo — Vet-Atlas (CT Scan & Écorché)',
    scientificName: 'Felis catus · Vet-Atlas',
    category: 'animal',
    badge: 'Động vật · Thú y CT Scan',
    description:
      'Mô hình 3D giải phẫu mèo thật từ Ketbome/vet-atlas gồm 4 lớp .glb (da, cơ, nội tạng, xương) với 104 cấu trúc giải phẫu và danh pháp Latinh NAV.',
    morphologySummary:
      '104 cấu trúc NAV · Xương đòn tiêu giảm tự do · Cột sống cực dẻo.',
    morphParams: [
      {
        id: 'uniformScale',
        label: 'Tỷ lệ mẫu vật',
        min: 0.7,
        max: 1.4,
        step: 0.02,
        defaultValue: 1.0,
        unit: 'x',
        description: 'Điều chỉnh kích thước mẫu mèo trên bàn giải phẫu.',
      },
    ],
    parts: {},
    defaultCamera: {
      position: [1.35, 0.75, 1.55],
      target: [0, 0.34, 0],
    },
    supineCamera: {
      position: [1.1, 1.75, 1.0],
      target: [0, 0.88, 0],
    },
  },

  vet_cow: {
    id: 'vet_cow',
    name: 'Bò — Vet-Atlas (Động vật nhai lại)',
    scientificName: 'Bos taurus · Vet-Atlas',
    category: 'animal',
    badge: 'Động vật · Nhai lại',
    description:
      'Mô hình 3D giải phẫu bò từ Ketbome/vet-atlas gồm 4 lớp .glb với 83 cấu trúc NAV đặc trưng loài nhai lại (dạ dày 4 túi, móng guốc chẵn, sừng và lồng ngực sâu).',
    morphologySummary:
      '83 cấu trúc NAV · Động vật nhai lại guốc chẵn · Dạ cỏ - tổ ong - lá sách - múi khế.',
    morphParams: [
      {
        id: 'uniformScale',
        label: 'Tỷ lệ mẫu vật',
        min: 0.7,
        max: 1.4,
        step: 0.02,
        defaultValue: 1.0,
        unit: 'x',
        description: 'Điều chỉnh kích thước hiển thị mẫu bò.',
      },
    ],
    parts: {},
    defaultCamera: {
      position: [1.8, 0.95, 2.0],
      target: [0, 0.45, 0],
    },
    supineCamera: {
      position: [1.35, 1.95, 1.25],
      target: [0, 0.9, 0],
    },
  },

  vet_horse: {
    id: 'vet_horse',
    name: 'Ngựa — Vet-Atlas (Động vật guốc lẻ)',
    scientificName: 'Equus caballus · Vet-Atlas',
    category: 'animal',
    badge: 'Động vật · Guốc lẻ',
    description:
      'Mô hình 3D giải phẫu ngựa từ Ketbome/vet-atlas gồm 4 lớp .glb với 87 cấu trúc NAV (chi ngón đơn, lồng ngực 18 đôi xương sườn, cơ lực đẩy tốc độ cao).',
    morphologySummary:
      '87 cấu trúc NAV · Guốc lẻ 1 ngón · 18 đôi xương sườn · Cơ gân chuyên hóa chạy.',
    morphParams: [
      {
        id: 'uniformScale',
        label: 'Tỷ lệ mẫu vật',
        min: 0.7,
        max: 1.4,
        step: 0.02,
        defaultValue: 1.0,
        unit: 'x',
        description: 'Điều chỉnh kích thước hiển thị mẫu ngựa.',
      },
    ],
    parts: {},
    defaultCamera: {
      position: [1.8, 0.98, 2.05],
      target: [0, 0.48, 0],
    },
    supineCamera: {
      position: [1.35, 1.95, 1.25],
      target: [0, 0.9, 0],
    },
  },

  avian: {
    id: 'avian',
    name: 'Động vật bay — Chim bồ câu',
    scientificName: 'Columba livia',
    category: 'animal',
    badge: 'Động vật · Chim / Bay lượn',
    description:
      'Giải phẫu chuyên hóa cho bay lượn: xương ức có mào lớn (keel), chi trước biến đổi thành cánh, hệ thống túi khí một chiều và khối cơ ngực khổng lồ.',
    morphologySummary:
      'Xương ức có mào (Carina) · Đòn hợp nhất (Chạc chữ Y) · Phổi + 9 túi khí · Cung chủ quay phải.',
    morphParams: [
      {
        id: 'wingSpread',
        label: 'Độ sải cánh',
        min: 0.35,
        max: 1.25,
        step: 0.02,
        defaultValue: 0.9,
        unit: 'x',
        description: 'Gấp hoặc mở rộng khớp cánh để quan sát cấu trúc xương cánh tay - cẳng tay - bàn tay chim.',
      },
      {
        id: 'muscleMass',
        label: 'Độ dày cơ bay (Cơ ngực)',
        min: 0.7,
        max: 1.35,
        step: 0.02,
        defaultValue: 1.0,
        unit: 'x',
        description: 'Thay đổi khối lượng cơ ngực lớn bám vào mào xương ức.',
      },
      {
        id: 'keelDepth',
        label: 'Độ sâu mào xương ức',
        min: 0.65,
        max: 1.4,
        step: 0.02,
        defaultValue: 1.0,
        unit: 'x',
        description: 'So sánh giữa chim bay khỏe (mào sâu) và chim ít bay (mào nông).',
      },
      {
        id: 'airSacInflation',
        label: 'Thể tích túi khí hô hấp',
        min: 0.75,
        max: 1.35,
        step: 0.02,
        defaultValue: 1.0,
        unit: 'x',
        description: 'Mô phỏng sự căng phồng của hệ túi khí trước và sau quanh nội tạng.',
      },
    ],
    parts: {
      cranium: {
        id: 'cranium',
        homologyGroup: 'cranium',
        name: 'Hộp sọ nhẹ & Mỏ sừng',
        latinName: 'Cranium avianum et Rostrum',
        system: 'skeletal',
        summary:
          'Xương sọ mỏng hợp nhất không có răng (giảm trọng lượng tối đa), hốc mắt rất lớn chiếm phần lớn hai bên đầu.',
        structureDetails: 'Mỏ trên có khớp động nhẹ với hộp sọ (cranial kinesis), cổ có tới 14 đốt sống hình chữ S.',
        speciesNotes: 'Không có răng và hàm nặng như thú, chức năng nghiền thức ăn chuyển xuống mề.',
        pathologyOrVariation: 'Hình dáng mỏ biến hóa cực đa dạng theo tập tính ăn hạt, hút mật hay săn mồi.',
        metrics: [
          { label: 'Răng', value: 'Không có (Giảm nặng)' },
          { label: 'Đốt sống cổ', value: '12–14 đốt (Rất linh hoạt)' },
          { label: 'Hốc mắt', value: 'Rất lớn' },
        ],
      },
      spine: {
        id: 'spine',
        homologyGroup: 'spine',
        name: 'Cột sống hợp nhất & Phao câu',
        latinName: 'Synsacrum et Pygostylus',
        system: 'skeletal',
        summary:
          'Các đốt sống ngực - thắt lưng - cùng hợp nhất thành khối cứng (synsacrum) giúp thân không bị vặn xoắn khi đập cánh.',
        structureDetails:
          'Các đốt sống đuôi cuối hợp nhất thành xương phao câu (pygostyle) nâng đỡ bộ lông đuôi lái hướng.',
        speciesNotes: 'Trái ngược với cột sống dẻo của chó, thân chim cực kỳ cứng vững để truyền lực cánh.',
        pathologyOrVariation: 'Số đốt cổ thay đổi từ 11 đến 25 đốt tùy loài chim.',
        metrics: [
          { label: 'Khối hợp nhất', value: 'Notarium + Synsacrum' },
          { label: 'Xương đuôi', value: 'Pygostyle (hợp nhất)' },
          { label: 'Độ cứng thân', value: 'Rất cao để bay' },
        ],
      },
      ribcage: {
        id: 'ribcage',
        homologyGroup: 'ribcage',
        name: 'Lồng ngực & Mào xương ức (Keel)',
        latinName: 'Sternum carinatum',
        system: 'skeletal',
        summary:
          'Xương ức phát triển một bản mào dọc cực lớn (carina/keel) làm bề mặt bám cho cơ đập cánh và nâng cánh.',
        structureDetails:
          'Các xương sườn có mấu móc (uncinate processes) gối lên sườn kế tiếp giúp lồng ngực chống chịu lực ép cơ bay.',
        speciesNotes:
          'Phía trước có xương đòn hợp nhất thành xương chạc chữ Y (furcula) hoạt động như lò xo dự trữ năng lượng khi đập cánh.',
        pathologyOrVariation: 'Các loài chim chạy (đà điểu) tiêu giảm hoàn toàn mào xương ức này.',
        metrics: [
          { label: 'Đặc trưng nổi bật', value: 'Mào xương ức (Keel)' },
          { label: 'Xương chạc (Furcula)', value: 'Đòn hợp nhất hình chữ Y' },
          { label: 'Mấu móc sườn', value: 'Gia cố lồng ngực' },
        ],
      },
      pelvis: {
        id: 'pelvis',
        homologyGroup: 'pelvis',
        name: 'Đai chậu mở & Khối Synsacrum',
        latinName: 'Pelvis aviana',
        system: 'skeletal',
        summary:
          'Xương chậu dài hợp nhất chặt với cột sống vùng lưng-cùng nhưng mở ở phía bụng (không có khớp mu khép kín ở đa số loài).',
        structureDetails: 'Giúp giảm khối lượng xương và thuận tiện cho việc đẻ trứng vỏ cứng.',
        speciesNotes: 'Khớp háng giữ tư thế đứng 2 chân cân bằng phía dưới trọng tâm cánh.',
        pathologyOrVariation: 'Cấu trúc khớp mu mở là điểm giải phẫu đặc trưng của lớp Chim.',
        metrics: [
          { label: 'Khớp mu', value: 'Mở (không khép vòng)' },
          { label: 'Liên kết sống', value: 'Hợp nhất thành Synsacrum' },
          { label: 'Trọng lượng xương', value: 'Xốp rỗng chứa khí' },
        ],
      },
      forelimb: {
        id: 'forelimb',
        homologyGroup: 'forelimb',
        name: 'Chi trước biến đổi thành Cánh',
        latinName: 'Ala (Membrum thoracicum)',
        system: 'skeletal',
        summary:
          'Cấu trúc tương đồng với tay người (cánh tay - quay/trụ - bàn tay) nhưng các xương cổ tay và bàn tay hợp nhất thành carpometacarpus.',
        structureDetails: 'Chỉ còn 3 ngón tiêu giảm để neo giữ nhóm lông cánh sơ cấp tạo lực đẩy khí động học.',
        speciesNotes:
          'Minh họa hoàn hảo khái niệm "cơ quan tương đồng" (homologous structures) khi đặt cạnh tay người và chân trước chó!',
        pathologyOrVariation: 'Tỷ lệ xương cánh tay / cẳng tay quyết định kiểu bay lượn hay vỗ nhanh.',
        metrics: [
          { label: 'Bàn tay hợp nhất', value: 'Carpometacarpus' },
          { label: 'Số ngón còn lại', value: '3 ngón tiêu giảm' },
          { label: 'Lõi xương', value: 'Xương rỗng khí (Pneumatic)' },
        ],
      },
      hindlimb: {
        id: 'hindlimb',
        homologyGroup: 'hindlimb',
        name: 'Chi sau (Xương ống chân hợp nhất)',
        latinName: 'Membrum pelvinum avianum',
        system: 'skeletal',
        summary:
          'Xương chày và cổ chân hợp nhất thành tibiotarsus, tiếp theo là xương bàn chân hợp nhất (tarsometatarsus) nâng cao dáng đứng.',
        structureDetails:
          'Cơ chế gân tự khóa ngón chân khi chim gập khớp cổ chân giúp chim đậu cành ngủ mà không rơi.',
        speciesNotes: 'Bàn chân 4 ngón (3 trước 1 sau) thích nghi bám cành và chạy đà cất cánh.',
        pathologyOrVariation: 'Khác biệt rõ giữa chân bám cành, chân màng bơi và chân vuốt săn mồi.',
        metrics: [
          { label: 'Đoạn hợp nhất', value: 'Tibiotarsus & Tarsometatarsus' },
          { label: 'Khóa ngón tự động', value: 'Gân gập khi đậu' },
          { label: 'Kiểu tiếp đất', value: 'Digitigrade' },
        ],
      },
      musculature: {
        id: 'musculature',
        homologyGroup: 'musculature',
        name: 'Khối cơ ngực bay (Pectoralis)',
        latinName: 'Musculus pectoralis et supracoracoideus',
        system: 'muscular',
        summary:
          'Chiếm tới 15–25% tổng trọng lượng cơ thể! Gồm cơ ngực lớn kéo cánh xuống và cơ trên quạ kéo cánh lên qua ròng rọc vai.',
        structureDetails:
          'Tập trung toàn bộ khối cơ nặng về phía bụng dưới trọng tâm giúp chim ổn định thăng bằng khi bay.',
        speciesNotes: 'Cơ lưng và cơ cánh ngoài rất mảnh để giảm mô men quán tính khi đập cánh.',
        pathologyOrVariation: 'Thanh trượt "Độ dày cơ bay" cho thấy khối cơ ôm trọn hai bên mào xương ức.',
        metrics: [
          { label: 'Tỷ trọng cơ bay', value: '15–25% khối lượng cơ thể' },
          { label: 'Cơ chế nâng cánh', value: 'Ròng rọc lỗ tam xương (Triosseal)' },
          { label: 'Trọng tâm khối cơ', value: 'Dưới trục cánh' },
        ],
      },
      heart: {
        id: 'heart',
        homologyGroup: 'heart',
        name: 'Tim 4 buồng nhịp cực nhanh',
        latinName: 'Cor avianum',
        system: 'cardiac',
        summary:
          'Tim 4 buồng có tỷ lệ lớn nhất trong các động vật có xương sống trên cạn để bơm oxy nuôi cơ bay cường độ cao.',
        structureDetails: 'Cung động mạch chủ uốn sang PHẢI (ngược với cung chủ quay trái ở người và chó).',
        speciesNotes: 'Nhịp tim chim bồ câu có thể đạt 180–240 bpm khi nghỉ và >500 bpm khi bay.',
        pathologyOrVariation: 'Thành thất trái rất dày tạo huyết áp hệ thống cao.',
        metrics: [
          { label: 'Hướng cung chủ', value: 'Quay sang PHẢI' },
          { label: 'Tỷ lệ tim/thân', value: '~1.2–1.5%' },
          { label: 'Nhịp sinh lý', value: '160–240 bpm' },
        ],
      },
      vascular: {
        id: 'vascular',
        homologyGroup: 'vascular',
        name: 'Hệ mạch cấp máu cơ ngực',
        latinName: 'Arteriae pectorales et Aorta',
        system: 'arterial',
        summary:
          'Các nhánh động mạch ngực (pectoral arteries) có đường kính lớn hơn cả động mạch chủ bụng nhằm cấp máu tối đa cho cơ bay.',
        structureDetails: 'Mạng lưới mao mạch dày đặc trao đổi nhiệt và oxy siêu tốc.',
        speciesNotes: 'Cung động mạch chủ bên phải là dấu ấn tiến hóa nhánh Sauropsida.',
        pathologyOrVariation: 'Huyết áp trung bình ở chim cao hơn động vật có vú cùng kích cỡ.',
        metrics: [
          { label: 'Nhánh ưu tiên', value: 'Động mạch ngực & cánh' },
          { label: 'Hồng cầu', value: 'Có nhân (Nucleated)' },
          { label: 'Huyết áp', value: '~140–170 mmHg' },
        ],
      },
      respiratory: {
        id: 'respiratory',
        homologyGroup: 'respiratory',
        name: 'Phổi cứng & Hệ thống Túi khí',
        latinName: 'Pulmones et Sacci pneumatici',
        system: 'respiratory',
        summary:
          'Phổi nhỏ nhưng cứng không giãn nở, kết nối với các túi khí trước và sau tạo dòng khí CHẢY MỘT CHIỀU liên tục qua phổi.',
        structureDetails:
          'Cần 2 chu kỳ hít-thở cho một luồng khí đi hết hệ thống, không có khí cặn trộn lẫn như phổi thú.',
        speciesNotes:
          'Các túi khí thậm chí thông vào khoang xương cánh và xương thân, vừa làm nhẹ cơ thể vừa tản nhiệt khi bay.',
        pathologyOrVariation: 'Hiệu suất lấy oxy vượt trội ở độ cao lớn nơi không khí loãng.',
        metrics: [
          { label: 'Số túi khí', value: '9 túi khí (kép + đơn)' },
          { label: 'Chiều dòng khí', value: 'Một chiều liên tục' },
          { label: 'Giãn nở phổi', value: 'Phổi cố định, túi khí co giãn' },
        ],
      },
      digestive: {
        id: 'digestive',
        homologyGroup: 'digestive',
        name: 'Diều, Dạ dày tuyến & Mề nghiền',
        latinName: 'Ingluvies, Proventriculus et Ventriculus',
        system: 'digestive',
        summary:
          'Thực quản phình thành diều dự trữ hạt, tiếp theo là dạ dày tuyến tiết men và mề (dạ dày cơ) nghiền thức ăn thay răng.',
        structureDetails: 'Ruột ngắn và quá trình tiêu hóa diễn ra nhanh để không mang tải nặng khi bay.',
        speciesNotes: 'Chim bồ câu còn tiết "sữa diều" nuôi con non trong tuần đầu.',
        pathologyOrVariation: 'Độ dày thành cơ mề phụ thuộc vào tỷ lệ hạt cứng trong khẩu phần.',
        metrics: [
          { label: 'Cấu trúc đặc trưng', value: 'Diều + Dạ dày tuyến + Mề' },
          { label: 'Thay thế răng', value: 'Cơ mề + sỏi nghiền' },
          { label: 'Túi mật', value: 'Tiêu giảm ở bồ câu' },
        ],
      },
      nervous: {
        id: 'nervous',
        homologyGroup: 'nervous',
        name: 'Não bộ (Thùy thị giác & Tiểu não lớn)',
        latinName: 'Encephalon et Lobi optici',
        system: 'nervous',
        summary:
          'Thùy thị giác (optic lobes) và tiểu não cực kỳ phát triển để xử lý không gian 3D tốc độ cao và giữ thăng bằng khi bay.',
        structureDetails: 'Vỏ đại não trơn (lissencephalic) nhưng mật độ tế bào thần kinh rất dày đặc.',
        speciesNotes: 'Ngược hẳn với chó thiên về hành khứu giác, não chim tối ưu cho thị giác và định hướng.',
        pathologyOrVariation: 'Thị giác chim bồ câu có thể phân biệt phổ cực tím và định hướng từ trường.',
        metrics: [
          { label: 'Vùng nổi trội', value: 'Thùy thị giác & Tiểu não' },
          { label: 'Bề mặt não', value: 'Trơn, mật độ nơ-ron cao' },
          { label: 'Thị lực', value: 'Tetrachromatic (4 thụ thể)' },
        ],
      },
    },
    defaultCamera: {
      position: [1.8, 1.05, 2.25],
      target: [0, 0.52, 0],
    },
    supineCamera: {
      position: [1.15, 1.85, 1.05],
      target: [0, 0.88, 0.02],
    },
  },

  amphibian_frog: {
    id: 'amphibian_frog',
    name: 'Động vật lưỡng cư — Ếch đồng',
    scientificName: 'Hoplobatrachus rugulosus',
    category: 'animal',
    badge: 'Động vật · Lưỡng cư',
    description:
      'Giải phẫu lưỡng cư điển hình: tim 3 buồng (2 tâm nhĩ, 1 tâm thất), phổi túi đơn giản kết hợp hô hấp qua da, cột sống ngắn với xương trâm đuôi (urostyle) và chi sau gấp chữ Z chuyên nhảy.',
    morphologySummary:
      'Tim 3 buồng · Tuần hoàn kép không hoàn toàn · Xương trâm đuôi (Urostyle) · Chi sau dài.',
    morphParams: [
      {
        id: 'uniformScale',
        label: 'Tỷ lệ mẫu vật',
        min: 0.75,
        max: 1.6,
        step: 0.02,
        defaultValue: 1.2,
        unit: 'x',
        description: 'Phóng đại mẫu ếch trên bàn giải phẫu.',
      },
    ],
    parts: {
      cranium: {
        id: 'cranium',
        homologyGroup: 'cranium',
        name: 'Hộp sọ dẹt & Ổ mắt lồi',
        latinName: 'Cranium amphibium',
        system: 'skeletal',
        summary: 'Hộp sọ rộng, dẹt với hốc mắt lớn hướng lên trên giúp quan sát khi ngâm mình dưới nước.',
        structureDetails: 'Có nhiều khoảng trống xương (fenestrae) giảm trọng lượng.',
        speciesNotes: 'Xương hàm trên có răng nhỏ giữ mồi, hàm dưới không răng.',
        pathologyOrVariation: 'Kích thước đầu rộng tương đối so với thân ngắn.',
        metrics: [{ label: 'Số đốt cổ', value: '1 đốt (Atlas)' }],
      },
      spine: {
        id: 'spine',
        homologyGroup: 'spine',
        name: 'Cột sống ngắn & Xương trâm đuôi',
        latinName: 'Columna vertebralis et Urostyle',
        system: 'skeletal',
        summary: 'Chỉ gồm 9 đốt sống thân nối vào thanh xương hợp nhất (urostyle) truyền lực bật nhảy từ hai chân sau.',
        structureDetails: 'Xương cánh chậu kéo dài song song với urostyle tạo khung chậu chữ V.',
        speciesNotes: 'Không có lồng ngực xương sườn hoàn chỉnh.',
        pathologyOrVariation: 'Đặc trưng thích nghi nhảy bật ở bộ Không đuôi (Anura).',
        metrics: [{ label: 'Số đốt sống', value: '9 đốt + Urostyle' }],
      },
      hindlimb: {
        id: 'hindlimb',
        homologyGroup: 'hindlimb',
        name: 'Chi sau bật nhảy (Tibiofibula)',
        latinName: 'Membrum pelvinum',
        system: 'skeletal',
        summary: 'Xương chày và xương mác hợp nhất thành tibiofibula, các xương cổ chân kéo dài tạo đòn bẩy 3 đoạn.',
        structureDetails: 'Cơ đùi phát triển rất khỏe.',
        speciesNotes: 'Gấp khúc chữ Z khi ngồi để tích lũy thế năng đàn hồi.',
        pathologyOrVariation: 'Bàn chân có màng bơi giữa các ngón.',
        metrics: [{ label: 'Hợp nhất xương', value: 'Tibiofibula' }],
      },
      heart: {
        id: 'heart',
        homologyGroup: 'heart',
        name: 'Tim 3 buồng (2 Nhĩ · 1 Thất)',
        latinName: 'Cor tripartitum',
        system: 'cardiac',
        summary: 'Cầu nối tiến hóa giữa tim 2 buồng của cá và tim 4 buồng của thú/chim: hai tâm nhĩ tách biệt đổ chung vào một tâm thất.',
        structureDetails: 'Có xoang tĩnh mạch và côn động mạch (conus arteriosus) điều tiết dòng máu.',
        speciesNotes: 'Máu giàu oxy từ phổi/da và máu nghèo oxy pha trộn một phần tại tâm thất.',
        pathologyOrVariation: 'Tuần hoàn kép chưa hoàn toàn.',
        metrics: [{ label: 'Số buồng tim', value: '3 buồng' }],
      },
      respiratory: {
        id: 'respiratory',
        homologyGroup: 'respiratory',
        name: 'Phổi túi đơn giản',
        latinName: 'Pulmones sacculati',
        system: 'respiratory',
        summary: 'Phổi dạng túi vách đơn giản có diện tích trao đổi khí nhỏ, bổ trợ bởi hô hấp qua da ẩm.',
        structureDetails: 'Ếch bơm khí vào phổi bằng động tác nuốt khí qua đáy miệng.',
        speciesNotes: 'Không có cơ hoành và xương sườn.',
        pathologyOrVariation: 'Tỷ lệ trao đổi khí qua da đạt tới 30–50%.',
        metrics: [{ label: 'Cơ chế thở', value: 'Áp suất dương đáy miệng' }],
      },
    },
    defaultCamera: {
      position: [0.95, 0.72, 1.15],
      target: [0, 0.22, 0.04],
    },
    supineCamera: {
      position: [0.9, 1.55, 0.85],
      target: [0, 0.88, 0.02],
    },
  },

  reptile_lizard: {
    id: 'reptile_lizard',
    name: 'Động vật bò sát — Thằn lằn',
    scientificName: 'Lacertilia · Reptilia',
    category: 'animal',
    badge: 'Động vật · Bò sát',
    description:
      'Giải phẫu bò sát bốn chân tư thế bò sát (sprawling): hộp sọ hai cung thái dương (diapsid), lồng ngực sườn dài, tim 3 buồng có vách ngăn hụt và đuôi dài cân bằng.',
    morphologySummary:
      'Tư thế bò sát (Sprawling) · Sọ Diapsid · Tim 3 buồng vách hụt · Đuôi dài.',
    morphParams: [
      {
        id: 'uniformScale',
        label: 'Tỷ lệ mẫu vật',
        min: 0.75,
        max: 1.5,
        step: 0.02,
        defaultValue: 1.1,
        unit: 'x',
        description: 'Điều chỉnh kích thước mẫu bò sát trên bàn giải phẫu.',
      },
    ],
    parts: {
      cranium: {
        id: 'cranium',
        homologyGroup: 'cranium',
        name: 'Hộp sọ Diapsid (2 hố thái dương)',
        latinName: 'Cranium diapsidum',
        system: 'skeletal',
        summary: 'Hộp sọ có hai hố thái dương sau ổ mắt giúp giảm nhẹ khối lượng và tăng không gian cơ nhai.',
        structureDetails: 'Xương vuông (quadrate) khớp động với hàm dưới.',
        speciesNotes: 'Đặc trưng tổ tiên của thằn lằn, cá sấu và chim.',
        pathologyOrVariation: 'Biến thiên mạnh giữa bò sát ăn thực vật và ăn thịt.',
        metrics: [{ label: 'Kiểu sọ', value: 'Diapsid' }],
      },
      spine: {
        id: 'spine',
        homologyGroup: 'spine',
        name: 'Cột sống dẻo & Đuôi dài',
        latinName: 'Columna vertebralis et Cauda',
        system: 'skeletal',
        summary: 'Cột sống uốn lượn ngang kết hợp với chuyển động chéo của 4 chi tạo bước di chuyển bò sát.',
        structureDetails: 'Đốt sống đuôi kéo dài chiếm gần 50% tổng chiều dài cơ thể.',
        speciesNotes: 'Nhiều loài thằn lằn có mặt cắt tự đứt đuôi (autotomy) ở thân đốt sống.',
        pathologyOrVariation: 'Đuôi tái sinh thay bằng ống sụn thay vì đốt xương.',
        metrics: [{ label: 'Chuyển động', value: 'Uốn ngang (Lateral undulation)' }],
      },
      heart: {
        id: 'heart',
        homologyGroup: 'heart',
        name: 'Tim 3 buồng có vách ngăn hụt',
        latinName: 'Cor reptilianum',
        system: 'cardiac',
        summary: 'Tâm thất có vách ngăn không hoàn toàn giúp phân tách tốt hơn dòng máu giàu và nghèo oxy.',
        structureDetails: 'Có hai cung động mạch chủ (trái và phải) xuất phát từ tâm thất.',
        speciesNotes: 'Cá sấu tiến hóa thêm bước nữa thành tim 4 buồng hoàn chỉnh.',
        pathologyOrVariation: 'Có thể điều hướng shunt máu khi nín thở lặn.',
        metrics: [{ label: 'Số buồng tim', value: '3 buồng (vách ngăn hụt)' }],
      },
    },
    defaultCamera: {
      position: [1.3, 0.78, 1.45],
      target: [0, 0.22, -0.08],
    },
    supineCamera: {
      position: [1.15, 1.72, 1.05],
      target: [0, 0.88, -0.05],
    },
  },

  teleost_fish: {
    id: 'teleost_fish',
    name: 'Động vật thủy sinh — Cá vây tia',
    scientificName: 'Actinopterygii',
    category: 'animal',
    badge: 'Động vật · Thủy sinh',
    description:
      'Giải phẫu cá xương (Teleost) thích nghi môi trường nước: bộ xương thủy động lực học, cung mang hô hấp, tim 2 buồng tuần hoàn đơn, bong bóng khí điều chỉnh độ nổi và khối cơ đốt hình chữ W.',
    morphologySummary:
      'Tim 2 buồng (Tuần hoàn đơn) · Mang trao đổi khí ngược dòng · Bong bóng khí · Cơ đốt Myomere.',
    morphParams: [
      {
        id: 'bodyDepth',
        label: 'Độ cao thân (Thủy động học)',
        min: 0.65,
        max: 1.4,
        step: 0.02,
        defaultValue: 1.0,
        unit: 'x',
        description: 'Biến đổi từ dáng thuôn dài bơi nhanh sang dáng dẹt cao bơi rạn san hô.',
      },
      {
        id: 'muscleMass',
        label: 'Độ dày khối cơ thân (Myomere)',
        min: 0.72,
        max: 1.35,
        step: 0.02,
        defaultValue: 1.0,
        unit: 'x',
        description: 'Thay đổi độ dày bó cơ phân đốt hai bên cột sống.',
      },
      {
        id: 'swimBladderSize',
        label: 'Thể tích bong bóng khí',
        min: 0.55,
        max: 1.45,
        step: 0.02,
        defaultValue: 1.0,
        unit: 'x',
        description: 'Mô phỏng điều tiết sức nổi trung hòa ở các độ sâu nước khác nhau.',
      },
      {
        id: 'finSpan',
        label: 'Kích thước vây lưng & vây đuôi',
        min: 0.7,
        max: 1.45,
        step: 0.02,
        defaultValue: 1.0,
        unit: 'x',
        description: 'Quan sát biến thiên diện tích vây tạo lực đẩy và giữ ổn định hướng bơi.',
      },
    ],
    parts: {
      cranium: {
        id: 'cranium',
        homologyGroup: 'cranium',
        name: 'Hộp sọ thủy động & Nắp mang',
        latinName: 'Cranium et Operculum',
        system: 'skeletal',
        summary:
          'Gồm khung sọ bảo vệ não, hàm kéo trượt tạo lực hút mồi trong nước và xương nắp mang (operculum) bơm nước qua mang.',
        structureDetails: 'Có nhiều khớp động liên kết giữa sọ, xương hàm và bộ xương cung mang.',
        speciesNotes: 'Không có cổ tách rời như thú hay chim; đầu gắn trực tiếp vào đai vai để giảm lực cản nước.',
        pathologyOrVariation: 'Hình dáng miệng hướng lên, hướng ngang hay hướng xuống phản ánh tầng kiếm ăn.',
        metrics: [
          { label: 'Đốt sống cổ', value: 'Không tách cổ' },
          { label: 'Cơ chế bắt mồi', value: 'Hút áp suất âm' },
          { label: 'Bảo vệ mang', value: 'Xương nắp mang (Operculum)' },
        ],
      },
      spine: {
        id: 'spine',
        homologyGroup: 'spine',
        name: 'Cột sống & Tia vây (Lưng - Đuôi)',
        latinName: 'Columna vertebralis et Radii pinnarum',
        system: 'skeletal',
        summary:
          'Chuỗi đốt sống đồng nhất có gai thần kinh cao phía trên và gai máu phía dưới, kết thúc ở vây đuôi tạo lực đẩy chính.',
        structureDetails:
          'Các tia vây (lepidotrichia) nối với xương nâng vây (pterygiophores) nằm sâu giữa khối cơ lưng.',
        speciesNotes: 'Cột sống chỉ uốn ngang sang trái-phải là chủ yếu, khác với uốn dọc lên-xuống ở thú chạy.',
        pathologyOrVariation: 'Hình thái vây đuôi chẻ sâu hay quạt tròn quyết định tốc độ bơi đường dài.',
        metrics: [
          { label: 'Mặt phẳng uốn', value: 'Ngang (Trái - Phải)' },
          { label: 'Kiểu đuôi', value: 'Homocercal (Đều 2 thùy)' },
          { label: 'Phân vùng sống', value: 'Thân + Đuôi' },
        ],
      },
      ribcage: {
        id: 'ribcage',
        homologyGroup: 'ribcage',
        name: 'Xương sườn tự do (Không xương ức)',
        latinName: 'Costae abdominales',
        system: 'skeletal',
        summary:
          'Xương sườn cá ôm lấy khoang tạng nhưng không nối vào xương ức ở mặt bụng vì cá không chịu trọng lực nén đứng và không thở bằng lồng ngực.',
        structureDetails: 'Thêm hệ xương dăm mảnh nằm giữa các vách cơ (epipleural/epineural bones).',
        speciesNotes: 'Sự vắng mặt xương ức cho phép khoang bụng giãn nở linh hoạt.',
        pathologyOrVariation: 'Số lượng xương dăm khác nhau rõ giữa các bộ cá.',
        metrics: [
          { label: 'Xương ức', value: 'Không có' },
          { label: 'Đầu dưới sườn', value: 'Tự do trong vách cơ' },
          { label: 'Chức năng', value: 'Neo vách cơ & bảo vệ tạng' },
        ],
      },
      forelimb: {
        id: 'forelimb',
        homologyGroup: 'forelimb',
        name: 'Đai vai & Vây ngực (Tương đồng chi trước)',
        latinName: 'Pinna pectoralis',
        system: 'skeletal',
        summary:
          'Đai vai gắn thẳng vào phía sau hộp sọ nâng đỡ cặp vây ngực dùng để phanh, rẽ hướng và giữ thăng bằng tại chỗ.',
        structureDetails: 'Các tia vây quạt nối vào xương gốc (radials) tương đồng nguồn gốc tiến hóa với chi trước động vật 4 chân.',
        speciesNotes: 'Là điểm khởi đầu tiến hóa trước khi vây thịt phát triển thành xương chi có ngón.',
        pathologyOrVariation: 'Vây ngực mở rộng như cánh ở cá chuồn hoặc cá rạn san hô.',
        metrics: [
          { label: 'Vị trí đai vai', value: 'Gắn ngay sau sọ' },
          { label: 'Chức năng chính', value: 'Lái, phanh & cân bằng' },
          { label: 'Tương đồng', value: 'Chi trước (Tay / Cánh)' },
        ],
      },
      hindlimb: {
        id: 'hindlimb',
        homologyGroup: 'hindlimb',
        name: 'Vây bụng (Tương đồng chi sau)',
        latinName: 'Pinna pelvica',
        system: 'skeletal',
        summary:
          'Cặp vây bụng nằm dưới thân giữ ổn định độ nghiêng (roll/pitch) khi bơi.',
        structureDetails: 'Treo trong mô mềm bụng bằng xương chậu đơn giản, không gắn vào cột sống.',
        speciesNotes: 'Ở nhiều loài cá vây tia tiến hóa, vây bụng dịch chuyển lên gần dưới vây ngực.',
        pathologyOrVariation: 'Có thể tiêu giảm hoàn toàn ở cá chình.',
        metrics: [
          { label: 'Liên kết cột sống', value: 'Không gắn trực tiếp' },
          { label: 'Chức năng', value: 'Chống lật ngang' },
          { label: 'Tương đồng', value: 'Chi sau (Chân)' },
        ],
      },
      musculature: {
        id: 'musculature',
        homologyGroup: 'musculature',
        name: 'Khối cơ phân đốt (Myomere)',
        latinName: 'Myomeri laterales',
        system: 'muscular',
        summary:
          'Các bó cơ xếp lớp hình chữ W (myomere) ngăn cách bởi vách mô liên kết (myosepta) truyền sóng co cơ mượt dọc thân tới đuôi.',
        structureDetails:
          'Tách thành cơ trắng (bứt tốc kỵ khí nhanh) chiếm tỷ trọng lớn và dải cơ đỏ dọc đường bên (bơi bền hiếu khí).',
        speciesNotes: 'Chiếm tới 50–65% khối lượng cơ thể — hiệu suất tạo lực đẩy rất cao nhờ lực đẩy Ác-si-mét nâng đỡ cơ thể.',
        pathologyOrVariation: 'Tỷ lệ cơ đỏ cao hơn ở cá ngừ, cá hồi bơi đường dài.',
        metrics: [
          { label: 'Hình thái bó cơ', value: 'Phân đốt chữ W' },
          { label: 'Tỷ trọng cơ', value: '50–65% khối lượng' },
          { label: 'Phân loại sợi', value: 'Cơ trắng + Dải cơ đỏ' },
        ],
      },
      heart: {
        id: 'heart',
        homologyGroup: 'heart',
        name: 'Tim 2 buồng chính (Tuần hoàn đơn)',
        latinName: 'Cor piscium',
        system: 'cardiac',
        summary:
          'Nằm ngay phía sau mang; gồm 1 tâm nhĩ và 1 tâm thất bơm máu nghèo oxy theo một vòng tuần hoàn duy nhất qua mang rồi thẳng tới cơ thể.',
        structureDetails: 'Kèm xoang tĩnh mạch (sinus venosus) đầu vào và hành động mạch (bulbus arteriosus) điều áp đầu ra.',
        speciesNotes:
          'Khác biệt căn bản với tim 4 buồng tuần hoàn kép ở người, chó và chim!',
        pathologyOrVariation: 'Áp lực máu giảm sau khi qua lưới mao mạch mang.',
        metrics: [
          { label: 'Số buồng chính', value: '2 buồng (1 Nhĩ · 1 Thất)' },
          { label: 'Kiểu tuần hoàn', value: 'Tuần hoàn đơn (Single loop)' },
          { label: 'Máu qua tim', value: '100% máu tĩnh mạch' },
        ],
      },
      vascular: {
        id: 'vascular',
        homologyGroup: 'vascular',
        name: 'Động mạch chủ bụng - Cung mang - Chủ lưng',
        latinName: 'Aorta ventralis et dorsalis',
        system: 'arterial',
        summary:
          'Động mạch chủ bụng chia các cung động mạch đi vào từng cung mang để lấy oxy, rồi hợp lại thành động mạch chủ lưng chạy dọc cột sống.',
        structureDetails: 'Tĩnh mạch chính sau thu hồi máu từ khối cơ thân và đuôi quay về tim.',
        speciesNotes: 'Mỗi lá mang đều có dòng máu chảy ngược chiều với dòng nước (trao đổi ngược dòng).',
        pathologyOrVariation: 'Hệ mao mạch kép tại mang đòi hỏi độ bền áp suất tinh tế.',
        metrics: [
          { label: 'Số cung động mạch mang', value: '4 đôi cung mang chức năng' },
          { label: 'Cơ chế lấy O2', value: 'Ngược dòng (Counter-current)' },
          { label: 'Hiệu suất lấy O2', value: 'Đạt >80% từ nước' },
        ],
      },
      respiratory: {
        id: 'respiratory',
        homologyGroup: 'respiratory',
        name: 'Bộ 4 đôi Cung mang (Hô hấp nước)',
        latinName: 'Branchiae',
        system: 'respiratory',
        summary:
          'Các lá mang mảnh xếp dày đặc tạo diện tích trao đổi khí khổng lồ với nước chảy qua khi cá mở miệng và đóng mở nắp mang.',
        structureDetails: 'Nước chỉ chứa ~1/30 lượng oxy so với không khí nên cơ chế trao đổi ngược dòng là sống còn.',
        speciesNotes: 'So sánh trực tiếp với phổi người/chó và hệ túi khí chim để thấy tiến hóa thích nghi môi trường.',
        pathologyOrVariation: 'Cá bơi nhanh liên tục (cá ngừ) dùng dòng nước thụ động (ram ventilation).',
        metrics: [
          { label: 'Cấu trúc', value: '4 đôi cung mang/bên' },
          { label: 'Môi trường', value: 'Oxy hòa tan trong nước' },
          { label: 'Bề mặt trao đổi', value: 'Sợi & phiến mang mảnh' },
        ],
      },
      specialized: {
        id: 'specialized',
        homologyGroup: 'specialized',
        name: 'Bong bóng khí (Điều chỉnh độ nổi)',
        latinName: 'Vesica natatoria',
        system: 'respiratory',
        summary:
          'Túi khí nằm ngay dưới cột sống giúp cá đạt trạng thái lơ lửng trung hòa ở độ sâu mong muốn mà không tốn năng lượng vây.',
        structureDetails: 'Tuyến khí (gas gland) và mạng lưới kỳ diệu (rete mirabile) điều tiết bơm hoặc xả khí vào túi.',
        speciesNotes: 'Cấu trúc chuyên biệt tiến hóa tương đồng nguồn gốc với phổi ở động vật có xương sống trên cạn!',
        pathologyOrVariation: 'Tiêu giảm hoặc mất ở cá sống đáy và cá sụn (cá mập).',
        metrics: [
          { label: 'Vị trí', value: 'Khoang lưng dưới thận' },
          { label: 'Chức năng', value: 'Cân bằng sức nổi (Buoyancy)' },
          { label: 'Thể tích chuẩn', value: '~5–7% thể tích thân' },
        ],
      },
      digestive: {
        id: 'digestive',
        homologyGroup: 'digestive',
        name: 'Gan, Dạ dày & Ruột ống',
        latinName: 'Hepar et Tractus digestorius',
        system: 'digestive',
        summary:
          'Ống tiêu hóa nằm gọn ở phần bụng trước ngay dưới bong bóng khí, thường có các manh tràng môn vị (pyloric caeca) tiết men tiêu hóa.',
        structureDetails: 'Gan lớn chứa nhiều lipid hỗ trợ dự trữ năng lượng và nhẹ hóa phần đầu.',
        speciesNotes: 'Chiều dài ruột biến thiên rất rõ giữa cá ăn thịt (ngắn) và cá ăn thực vật (cuộn dài).',
        pathologyOrVariation: 'Kích thước khoang tạng bị giới hạn gọn để giữ dáng thuôn thủy động.',
        metrics: [
          { label: 'Manh tràng môn vị', value: 'Tăng diện tích hấp thu' },
          { label: 'Vị trí khoang tạng', value: 'Nửa trước mặt bụng' },
          { label: 'Chiều dài ruột', value: 'Tùy chế độ ăn' },
        ],
      },
      nervous: {
        id: 'nervous',
        homologyGroup: 'nervous',
        name: 'Não cá, Đường bên & Tủy sống',
        latinName: 'Encephalon et Linea lateralis',
        system: 'nervous',
        summary:
          'Não gồm thùy khứu, thùy thị giác rất lớn và tiểu não điều phối bơi 3D; nối với dây thần kinh đường bên cảm nhận rung động dòng nước.',
        structureDetails: 'Hệ thống đường bên (lateral line) đóng vai trò như "radar áp suất" phát hiện con mồi và chướng ngại.',
        speciesNotes: 'Đại não nhỏ hơn nhiều so với thú, nhường vai trò trung tâm xử lý cho mái thị giác (optic tectum).',
        pathologyOrVariation: 'Các loài sống vùng nước đục có râu vị giác và đường bên phát triển mạnh hơn thùy thị giác.',
        metrics: [
          { label: 'Giác quan đặc trưng', value: 'Đường bên (Cảm nhận áp suất)' },
          { label: 'Trung tâm chính', value: 'Mái thị giác & Tiểu não' },
          { label: 'Tủy sống', value: 'Chạy suốt tới gốc đuôi' },
        ],
      },
    },
    defaultCamera: {
      position: [1.75, 0.85, 2.25],
      target: [0, 0.48, 0],
    },
    supineCamera: {
      position: [1.2, 1.85, 1.15],
      target: [0, 0.88, 0.0],
    },
  },
};

export const SPECIMEN_LIST: SpecimenDefinition[] = Object.values(SPECIMENS);
