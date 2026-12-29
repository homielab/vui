// The words around the icons on the docs page: names, group and one line of story each.
// The drawings are in src/icons/; tests/unit/icons.test.mjs keeps the two lists in step.
export interface VnIconStory {
  name: string
  group: 'tet' | 'life' | 'place'
  vi: [title: string, story: string]
  en: [title: string, story: string]
}

export const VN_ICON_STORIES: VnIconStory[] = [
  {
    name: 'hoa-mai',
    group: 'tet',
    vi: ['Hoa mai', 'Nhà ở miền Nam tuốt lá mai từ giữa tháng Chạp để cây kịp nở vàng đúng Tết.'],
    en: ['Mai blossom', 'Southern homes strip the leaves in the middle of the last lunar month so the tree turns yellow right at Tết.']
  },
  {
    name: 'hoa-dao',
    group: 'tet',
    vi: ['Hoa đào', 'Tết miền Bắc cắm một cành đào; làng Nhật Tân bên hồ Tây trồng đào bán Tết từ nhiều đời.'],
    en: ['Peach blossom', 'The branch of a northern Tết; Nhật Tân village by West Lake has grown it for generations.']
  },
  {
    name: 'banh-chung',
    group: 'tet',
    vi: ['Bánh chưng', 'Gói lá dong, buộc lạt, luộc suốt đêm; truyện Lang Liêu kể chiếc bánh vuông này là hình của đất.'],
    en: ['Bánh chưng', 'Sticky rice wrapped in dong leaves, tied with bamboo string and boiled all night; in the tale of Lang Liêu its square stands for the earth.']
  },
  {
    name: 'den-long',
    group: 'tet',
    vi: ['Đèn lồng', 'Khung tre bọc lụa; tối 14 âm lịch hằng tháng, phố cổ Hội An bớt đèn điện để đèn lồng soi phố.'],
    en: ['Silk lantern', 'Silk over bamboo ribs; on the 14th night of each lunar month Hội An dims its electric lights and lets the lanterns light the street.']
  },
  {
    name: 'den-ong-sao',
    group: 'tet',
    vi: ['Đèn ông sao', 'Năm cánh tre dán giấy bóng kính, trẻ con rước đi quanh xóm đêm Trung thu.'],
    en: ['Star lantern', 'Five bamboo points covered in cellophane, carried around the neighbourhood by children at Mid-Autumn.']
  },
  {
    name: 'li-xi',
    group: 'tet',
    vi: ['Lì xì', 'Phong bao đỏ mừng tuổi đầu năm: tiền ít hay nhiều không quan trọng bằng lời chúc đi kèm.'],
    en: ['Lì xì envelope', 'The red envelope of the new year: the wish that comes with it matters more than the money inside.']
  },
  {
    name: 'mam-ngu-qua',
    group: 'tet',
    vi: ['Mâm ngũ quả', 'Năm thứ quả trên bàn thờ ngày Tết; miền Nam bày mãng cầu, dừa, đu đủ, xoài, đọc lên nghe như "cầu vừa đủ xài".'],
    en: ['Five-fruit tray', 'Five fruits on the family altar; in the South the names of soursop, coconut, papaya and mango sound like a wish for "just enough to spend".']
  },
  {
    name: 'phao-giay',
    group: 'tet',
    vi: ['Pháo giấy', 'Pháo nổ bị cấm từ đầu năm 1995; ngày vui từ đó nổ bằng giấy màu.'],
    en: ['Confetti popper', 'Firecrackers have been banned since the start of 1995; celebrations now go off in coloured paper.']
  },
  {
    name: 'non-la',
    group: 'life',
    vi: ['Nón lá', 'Lá khâu lên những vòng tre; nón làng Chuông ở Hà Nội và nón bài thơ xứ Huế nổi tiếng hơn cả.'],
    en: ['Conical hat', 'Palm leaves sewn onto bamboo rings; the best known come from Chuông village in Hà Nội and from Huế, with a poem between the leaves.']
  },
  {
    name: 'xe-may',
    group: 'life',
    vi: ['Xe máy', 'Honda vào miền Nam từ những năm 1960, quen tới mức nhiều nơi gọi xe máy nào cũng là "xe Honda".'],
    en: ['Motorbike', 'Hondas arrived in the South in the 1960s and became so common that many people call any motorbike a "Honda".']
  },
  {
    name: 'xich-lo',
    group: 'life',
    vi: ['Xích lô', 'Khách ngồi trước, người đạp ngồi sau. Xe ra đời ở Phnôm Pênh năm 1939 rồi về Sài Gòn.'],
    en: ['Cyclo', 'The passenger sits in front, the driver pedals behind. It was born in Phnom Penh in 1939, then came to Sài Gòn.']
  },
  {
    name: 'ganh-hang-rong',
    group: 'life',
    vi: ['Gánh hàng rong', 'Một đòn gánh, hai chiếc thúng: cả gian hàng đi trên vai người bán.'],
    en: ['Street vendor’s load', 'One shoulder pole, two baskets: a whole shop walks on the seller’s shoulder.']
  },
  {
    name: 'ghe',
    group: 'life',
    vi: ['Ghe', 'Ghe có mui chở hàng ra chợ nổi miền Tây; người bán treo món hàng lên cây bẹo để khách thấy từ xa.'],
    en: ['Mekong boat', 'Covered boats bring goods to the floating markets; sellers hang a sample from a tall pole so buyers can see it from afar.']
  },
  {
    name: 'quat-giay',
    group: 'life',
    vi: ['Quạt giấy', 'Nan tre phết giấy, xếp lại vừa bàn tay; làng Chàng Sơn ở Hà Nội có nghề làm quạt lâu đời.'],
    en: ['Paper fan', 'Paper pasted on bamboo ribs, folding to fit a hand; Chàng Sơn village in Hà Nội has long lived from making them.']
  },
  {
    name: 'am-tra',
    group: 'life',
    vi: ['Ấm trà', 'Khách tới nhà, việc đầu tiên là pha một ấm trà; chuyện gì cũng bắt đầu sau chén đầu.'],
    en: ['Teapot', 'A guest arrives and the first thing is a pot of tea; every conversation starts after the first cup.']
  },
  {
    name: 'bat-pho',
    group: 'life',
    vi: ['Bát phở', 'Phở có từ đầu thế kỷ 20 ở miền Bắc; Nam Định và Hà Nội tới giờ vẫn tranh nhau là quê.'],
    en: ['Bowl of phở', 'Phở appeared in the North in the early 20th century; Nam Định and Hà Nội still argue over whose it is.']
  },
  {
    name: 'banh-mi',
    group: 'life',
    vi: ['Bánh mì', 'Ổ bánh của người Pháp, về Việt Nam ngắn lại, vỏ giòn ruột xốp, rồi kẹp pa-tê, đồ chua và rau mùi.'],
    en: ['Bánh mì', 'A French loaf that grew shorter and lighter in Vietnam, then took in pâté, pickles and coriander.']
  },
  {
    name: 'ca-phe-phin',
    group: 'life',
    vi: ['Cà phê phin', 'Nước nóng nhỏ từng giọt qua chiếc phin xuống ly; ngồi chờ cũng là một phần của ly cà phê.'],
    en: ['Phin coffee', 'Hot water drips through a small metal filter into the glass; the wait is part of the coffee.']
  },
  {
    name: 'mai-dinh',
    group: 'place',
    vi: ['Mái đình', 'Đình là nhà chung của làng: thờ thành hoàng, họp việc làng, mở hội. Mái rất lớn, bốn góc cong lên gọi là đầu đao.'],
    en: ['Communal house roof', 'The village’s shared house: its guardian spirit, its meetings, its festivals. The roof is huge, and its four corners curl up.']
  },
  {
    name: 'cong-lang',
    group: 'place',
    vi: ['Cổng làng', 'Đường vào làng đi qua một vòm cổng; ngày trước cứ tối là cổng đóng, có người canh.'],
    en: ['Village gate', 'The road into a village passed under an arch; in the old days it was shut and guarded at night.']
  },
  {
    name: 'chua-mot-cot',
    group: 'place',
    vi: ['Chùa Một Cột', 'Vua Lý Thái Tông cho dựng năm 1049 sau giấc mơ thấy Phật Quan Âm trên đài sen; tòa hiện nay dựng lại năm 1955.'],
    en: ['One Pillar Pagoda', 'King Lý Thái Tông had it built in 1049 after dreaming of Quan Âm on a lotus; the present one was rebuilt in 1955.']
  },
  {
    name: 'cau-tre',
    group: 'place',
    vi: ['Cầu tre', 'Vài cây tre bắc qua rạch, thêm một tay vịn; miền Tây gọi là cầu khỉ, vì dáng người lom khom khi đi qua.'],
    en: ['Bamboo bridge', 'A few bamboo poles over a canal and one handrail; the Mekong Delta calls it a monkey bridge, after the crouch of those who cross.']
  },
  {
    name: 'ruong-bac-thang',
    group: 'place',
    vi: ['Ruộng bậc thang', 'Người Mông ở Mù Cang Chải, người Hà Nhì ở Y Tý đắp bờ theo sườn núi để giữ nước trồng lúa.'],
    en: ['Rice terraces', 'The Mông of Mù Cang Chải and the Hà Nhì of Y Tý bank up the mountainside to hold water for rice.']
  },
  {
    name: 'gieng-lang',
    group: 'place',
    vi: ['Giếng làng', 'Nơi cả làng gánh nước và gặp nhau; cùng cây đa và sân đình, nó làm nên hình ảnh một làng Bắc Bộ.'],
    en: ['Village well', 'Where the whole village drew water and met; with the banyan tree and the communal yard, it is the picture of a northern village.']
  },
  {
    name: 'co-viet-nam',
    group: 'place',
    vi: ['Cờ Việt Nam', 'Cờ đỏ sao vàng treo trước mỗi nhà ngày Quốc khánh 2/9 và dịp Tết. Icon chỉ có một màu; cần đúng màu cờ thì dùng component VnFlag.'],
    en: ['Flag of Vietnam', 'The gold star on red hangs outside every home on National Day, 2 September, and at Tết. The icon has one colour; for the real ones use the VnFlag component.']
  }
]
