// Tên tỉnh và vùng của Nhật. Sinh bằng tools/build_places.py, sửa ở tools/places.txt. Nguồn ghi trong tools/build_places.py.
// l: [mã tỉnh, tên đủ, cách đọc, giọng tên đủ, giọng tên ngắn, tên latin, Hán Việt tên ngắn, tỉnh lỵ, cách đọc, tên latin tỉnh lỵ]
export const REGIONS = [
  {k:"hokkaido",w:"北海道",r:"ほっかいどう",a:3,vi:"Hokkaido",hv:"Bắc Hải Đạo",note:"Vùng chỉ gồm một tỉnh, cũng tên là 北海道.",l:[
    [1,"北海道","ほっかいどう",3,3,"Hokkaido","Bắc Hải Đạo","札幌市","さっぽろし","Sapporo"]]},
  {k:"tohoku",w:"東北地方",r:"とうほくちほう",a:5,vi:"vùng Tohoku",hv:"Đông Bắc Địa Phương",note:"東北 nghĩa là đông bắc. Vùng ở phía bắc đảo Honshu.",l:[
    [2,"青森県","あおもりけん",4,2,"Aomori","Thanh Sâm","青森市","あおもりし","Aomori"],
    [3,"岩手県","いわてけん",3,1,"Iwate","Nham Thủ","盛岡市","もりおかし","Morioka"],
    [4,"宮城県","みやぎけん",3,1,"Miyagi","Cung Thành","仙台市","せんだいし","Sendai"],
    [5,"秋田県","あきたけん",3,1,"Akita","Thu Điền","秋田市","あきたし","Akita"],
    [6,"山形県","やまがたけん",4,2,"Yamagata","Sơn Hình","山形市","やまがたし","Yamagata"],
    [7,"福島県","ふくしまけん",4,2,"Fukushima","Phúc Đảo","福島市","ふくしまし","Fukushima"]]},
  {k:"kanto",w:"関東地方",r:"かんとうちほう",a:5,vi:"vùng Kanto",hv:"Quan Đông Địa Phương",note:"Vùng có thủ đô Tokyo.",l:[
    [8,"茨城県","いばらきけん",4,2,"Ibaraki","Tỳ Thành","水戸市","みとし","Mito"],
    [9,"栃木県","とちぎけん",3,1,"Tochigi","Lệ Mộc","宇都宮市","うつのみやし","Utsunomiya"],
    [10,"群馬県","ぐんまけん",3,1,"Gunma","Quần Mã","前橋市","まえばしし","Maebashi"],
    [11,"埼玉県","さいたまけん",4,1,"Saitama","Kỳ Ngọc","さいたま市","さいたまし","Saitama"],
    [12,"千葉県","ちばけん",2,1,"Chiba","Thiên Diệp","千葉市","ちばし","Chiba"],
    [13,"東京都","とうきょうと",3,0,"Tokyo","Đông Kinh","新宿区","しんじゅくく","Shinjuku"],
    [14,"神奈川県","かながわけん",4,2,"Kanagawa","Thần Nại Xuyên","横浜市","よこはまし","Yokohama"]]},
  {k:"chubu",w:"中部地方",r:"ちゅうぶちほう",a:4,vi:"vùng Chubu",hv:"Trung Bộ Địa Phương",note:"中部 nghĩa là miền trung. Hay chia nhỏ thành 北陸, 東海, 甲信越.",l:[
    [15,"新潟県","にいがたけん",4,0,"Niigata","Tân Tích","新潟市","にいがたし","Niigata"],
    [16,"富山県","とやまけん",3,1,"Toyama","Phú Sơn","富山市","とやまし","Toyama"],
    [17,"石川県","いしかわけん",4,0,"Ishikawa","Thạch Xuyên","金沢市","かなざわし","Kanazawa"],
    [18,"福井県","ふくいけん",3,1,"Fukui","Phúc Tỉnh","福井市","ふくいし","Fukui"],
    [19,"山梨県","やまなしけん",4,2,"Yamanashi","Sơn Lê","甲府市","こうふし","Kofu"],
    [20,"長野県","ながのけん",3,1,"Nagano","Trường Dã","長野市","ながのし","Nagano"],
    [21,"岐阜県","ぎふけん",2,0,"Gifu","Kỳ Phụ","岐阜市","ぎふし","Gifu"],
    [22,"静岡県","しずおかけん",4,2,"Shizuoka","Tĩnh Cương","静岡市","しずおかし","Shizuoka"],
    [23,"愛知県","あいちけん",3,1,"Aichi","Ái Tri","名古屋市","なごやし","Nagoya"]]},
  {k:"kinki",w:"近畿地方",r:"きんきちほう",a:4,vi:"vùng Kinki",hv:"Cận Kỳ Địa Phương",note:"Hay gọi là 関西. 三重県 cũng thường được xếp vào 東海.",l:[
    [24,"三重県","みえけん",2,1,"Mie","Tam Trọng","津市","つし","Tsu"],
    [25,"滋賀県","しがけん",2,1,"Shiga","Tư Hạ","大津市","おおつし","Otsu"],
    [26,"京都府","きょうとふ",3,1,"Kyoto","Kinh Đô","京都市","きょうとし","Kyoto"],
    [27,"大阪府","おおさかふ",4,0,"Osaka","Đại Phản","大阪市","おおさかし","Osaka"],
    [28,"兵庫県","ひょうごけん",3,1,"Hyogo","Binh Khố","神戸市","こうべし","Kobe"],
    [29,"奈良県","ならけん",2,1,"Nara","Nại Lương","奈良市","ならし","Nara"],
    [30,"和歌山県","わかやまけん",4,2,"Wakayama","Hòa Ca Sơn","和歌山市","わかやまし","Wakayama"]]},
  {k:"chugoku",w:"中国地方",r:"ちゅうごくちほう",a:5,vi:"vùng Chugoku",hv:"Trung Quốc Địa Phương",note:"Viết giống tên nước Trung Quốc (中国), nên khi nói về vùng này thường thêm 地方.",l:[
    [31,"鳥取県","とっとりけん",4,0,"Tottori","Điểu Thủ","鳥取市","とっとりし","Tottori"],
    [32,"島根県","しまねけん",3,1,"Shimane","Đảo Căn","松江市","まつえし","Matsue"],
    [33,"岡山県","おかやまけん",4,2,"Okayama","Cương Sơn","岡山市","おかやまし","Okayama"],
    [34,"広島県","ひろしまけん",4,0,"Hiroshima","Quảng Đảo","広島市","ひろしまし","Hiroshima"],
    [35,"山口県","やまぐちけん",4,2,"Yamaguchi","Sơn Khẩu","山口市","やまぐちし","Yamaguchi"]]},
  {k:"shikoku",w:"四国地方",r:"しこくちほう",a:4,vi:"vùng Shikoku",hv:"Tứ Quốc Địa Phương",note:"四国 nghĩa là bốn xứ. Đảo này có bốn tỉnh.",l:[
    [36,"徳島県","とくしまけん",4,2,"Tokushima","Đức Đảo","徳島市","とくしまし","Tokushima"],
    [37,"香川県","かがわけん",3,1,"Kagawa","Hương Xuyên","高松市","たかまつし","Takamatsu"],
    [38,"愛媛県","えひめけん",3,1,"Ehime","Ái Viện","松山市","まつやまし","Matsuyama"],
    [39,"高知県","こうちけん",3,1,"Kochi","Cao Tri","高知市","こうちし","Kochi"]]},
  {k:"kyushu",w:"九州地方",r:"きゅうしゅうちほう",a:5,vi:"vùng Kyushu",hv:"Cửu Châu Địa Phương",note:"Ở đây tính cả 沖縄県, nên còn viết là 九州・沖縄.",l:[
    [40,"福岡県","ふくおかけん",4,2,"Fukuoka","Phúc Cương","福岡市","ふくおかし","Fukuoka"],
    [41,"佐賀県","さがけん",2,1,"Saga","Tá Hạ","佐賀市","さがし","Saga"],
    [42,"長崎県","ながさきけん",4,2,"Nagasaki","Trường Khi","長崎市","ながさきし","Nagasaki"],
    [43,"熊本県","くまもとけん",4,0,"Kumamoto","Hùng Bản","熊本市","くまもとし","Kumamoto"],
    [44,"大分県","おおいたけん",4,1,"Oita","Đại Phân","大分市","おおいたし","Oita"],
    [45,"宮崎県","みやざきけん",4,2,"Miyazaki","Cung Khi","宮崎市","みやざきし","Miyazaki"],
    [46,"鹿児島県","かごしまけん",4,0,"Kagoshima","Lộc Nhi Đảo","鹿児島市","かごしまし","Kagoshima"],
    [47,"沖縄県","おきなわけん",4,0,"Okinawa","Xung Thằng","那覇市","なはし","Naha"]]}];
export const OTHERS = [{"w":"関西","r":"かんさい","a":1,"vi":"vùng Kansai","hv":"Quan Tây","note":"Thường chỉ hai phủ bốn tỉnh: 大阪, 京都, 兵庫, 奈良, 滋賀, 和歌山. Gần trùng với 近畿.","in":[25,26,27,28,29,30]},{"w":"北陸","r":"ほくりく","a":0,"vi":"vùng Hokuriku","hv":"Bắc Lục","note":"Ven biển phía bắc miền trung. Cơ quan khí tượng tính cả 新潟, có nơi chỉ tính ba tỉnh còn lại.","in":[15,16,17,18]},{"w":"東海","r":"とうかい","a":0,"vi":"vùng Tokai","hv":"Đông Hải","note":"Gồm 静岡, 岐阜, 愛知 và 三重.","in":[21,22,23,24]},{"w":"甲信越","r":"こうしんえつ","a":3,"vi":"vùng Koshinetsu","hv":"Giáp Tín Việt","note":"Gồm 山梨, 長野 và 新潟. Hay nghe trong bản tin thời tiết.","in":[15,19,20]},{"w":"本州","r":"ほんしゅう","a":1,"vi":"đảo Honshu","hv":"Bản Châu","note":"Đảo lớn nhất, có các vùng từ 東北 đến 中国.","in":[2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31,32,33,34,35]}];
export const UNITS = [{"w":"都","r":"と","a":1,"vi":"đô","hv":"Đô","note":"Chỉ dùng cho 東京都."},{"w":"道","r":"どう","a":1,"vi":"đạo","hv":"Đạo","note":"Chỉ dùng cho 北海道."},{"w":"府","r":"ふ","a":1,"vi":"phủ","hv":"Phủ","note":"Chỉ có 大阪府 và 京都府."},{"w":"県","r":"けん","a":1,"vi":"tỉnh","hv":"Huyện","note":"43 tỉnh còn lại."}];
export const CHARS = {"青":["Thanh","xanh"],"森":["Sâm","rừng"],"岩":["Nham","đá tảng"],"宮":["Cung","cung, đền"],"城":["Thành","thành"],"秋":["Thu","mùa thu"],"田":["Điền","ruộng"],"形":["Hình","hình dáng"],"福":["Phúc","may mắn"],"島":["Đảo","đảo"],"茨":["Tỳ","gai"],"栃":["Lệ","cây dẻ ngựa"],"群":["Quần","bầy, nhóm"],"馬":["Mã","ngựa"],"埼":["Kỳ","mũi đất"],"玉":["Ngọc","viên ngọc"],"葉":["Diệp","lá"],"京":["Kinh","kinh đô"],"神":["Thần","thần"],"奈":["Nại","chỉ dùng ghi âm"],"潟":["Tích","đầm phá"],"富":["Phú","giàu"],"石":["Thạch","đá"],"井":["Tỉnh","giếng"],"梨":["Lê","quả lê"],"野":["Dã","đồng ruộng"],"岐":["Kỳ","ngả rẽ"],"阜":["Phụ","gò đất"],"静":["Tĩnh","yên tĩnh"],"岡":["Cương","đồi"],"愛":["Ái","yêu"],"知":["Tri","biết"],"重":["Trọng","nặng"],"滋":["Tư","nuôi dưỡng"],"賀":["Hạ","chúc mừng"],"都":["Đô","thủ đô"],"阪":["Phản","dốc"],"兵":["Binh","lính"],"庫":["Khố","kho"],"良":["Lương","tốt"],"和":["Hòa","hòa hợp"],"歌":["Ca","bài hát"],"鳥":["Điểu","chim"],"取":["Thủ","lấy"],"根":["Căn","rễ"],"広":["Quảng","rộng"],"徳":["Đức","đức độ"],"香":["Hương","mùi thơm"],"媛":["Viện","cô gái đẹp"],"佐":["Tá","giúp"],"崎":["Khi","mũi đất"],"熊":["Hùng","gấu"],"児":["Nhi","trẻ nhỏ"],"鹿":["Lộc","hươu"],"沖":["Xung","ngoài khơi"],"縄":["Thằng","dây thừng"],"県":["Huyện","tỉnh"],"府":["Phủ","phủ"],"地":["Địa","đất"],"方":["Phương","hướng, phía"],"関":["Quan","cửa ải"],"部":["Bộ","bộ phận"],"近":["Cận","gần"],"畿":["Kỳ","vùng quanh kinh đô"],"州":["Châu","bang, châu"],"陸":["Lục","đất liền"],"海":["Hải","biển"],"甲":["Giáp","áo giáp"],"信":["Tín","tin"],"越":["Việt","vượt qua"]};
