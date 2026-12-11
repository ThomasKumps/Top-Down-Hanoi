// Bói Kiều (hoofdstuk 12): Thanh (vanaf juni Đức) slaat Truyện Kiều open. kieu() geeft de groep uit
// Ag en het kamp dat Đức het minst vertrouwt; per groep kiest Ink een vers (shuffle). Echte regels
// van Nguyễn Du, Vietnamees met een Engelse vertaling eronder (7.1). Geen naam, geen uitleg.
// ALLE VERZEN, REGELNUMMERS EN VERTALINGEN: NA TE KIJKEN door een vertaler (12.5). Waar het
// regelnummer onzeker is, staat "ca.".
// Een scène roept het aan als tunnel: -> kieu_vers -> (of rechtstreeks -> kieu_rustig -> enz.).

=== kieu_vers ===
{ kieu():
- "rustig": -> kieu_rustig ->
- "onrust_og": -> kieu_onrust_og ->
- "onrust_ng": -> kieu_onrust_ng ->
- "gevaar_og": -> kieu_gevaar_og ->
- else: -> kieu_gevaar_ng ->
}
->->

// Rust, het lot, geduld.
=== kieu_rustig ===
{shuffle:
// câu 41–42
- Cỏ non xanh tận chân trời, cành lê trắng điểm một vài bông hoa. # vers
  Young grass, green to the edge of the sky; on the pear branch, a few white blossoms. # vertaling
// câu 3251–3252
- Thiện căn ở tại lòng ta, chữ tâm kia mới bằng ba chữ tài. # vers
  The root of goodness lies in our own heart; a good heart is worth three talents. # vertaling
// câu 3249–3250
- Đã mang lấy nghiệp vào thân, cũng đừng trách lẫn trời gần trời xa. # vers
  Once you carry your fate in your body, do not blame the heavens, near or far. # vertaling
}
->->

// Onrust, oude garde: bedrog dat stil blijft, een vriendelijk gezicht dat onthoudt (Hoạn Thư).
=== kieu_onrust_og ===
{shuffle:
// over Hoạn Thư, câu ca. 1525–1526
- Bề ngoài thơn thớt nói cười, mà trong nham hiểm giết người không dao. # vers
  Outside, all smiles and gentle talk; inside, so cunning she kills without a knife. # vertaling
// Kiều over Hoạn Thư, câu ca. 1811–1812
- Đàn bà dễ có mấy tay, đời xưa mấy mặt, đời này mấy gan! # vers
  How few women have such hands. In all the ages, how few such faces, such nerve. # vertaling
}
->->

// Onrust, nieuw geld: wie redding belooft en verkoopt (Mã Giám Sinh, Tú Bà, Sở Khanh).
=== kieu_onrust_ng ===
{shuffle:
// Mã Giám Sinh komt "trouwen", câu ca. 623–624
- Quá niên trạc ngoại tứ tuần, mày râu nhẵn nhụi, áo quần bảnh bao. # vers
  Past forty, perhaps a little more; a smooth-shaven face, and very fine clothes. # vertaling
// het afdingen op de prijs van Kiều, câu ca. 647–648
- Cò kè bớt một thêm hai, giờ lâu ngã giá vàng ngoài bốn trăm. # vers
  Haggling, one off here, two on there; at long last the price: four hundred in gold. # vertaling
}
->->

// Gevaar, oude garde: zoals onrust, dreigender.
=== kieu_gevaar_og ===
{shuffle:
// Hoạn Thư smeedt haar wraak, câu ca. 1527–1528
- Làm cho cho mệt cho mê, làm cho đau đớn ê chề cho coi! # vers
  Wear her out, make her lose her mind; make her suffer, shamed, and let her see! # vertaling
// Thúc Sinh waarschuwt Kiều in het huis van Hoạn Thư, câu ca. 1867–1868
- Ở đây tai vách mạch rừng, thấy ai người cũ cũng đừng nhìn chi. # vers
  Here the walls have ears and the woods have veins; if you see someone you once knew, do not look. # vertaling
}
->->

// Gevaar, nieuw geld: zoals onrust, dreigender.
=== kieu_gevaar_ng ===
{shuffle:
// na Mã Giám Sinh, câu ca. 761–762
- Tiếc thay một đóa trà mi, con ong đã tỏ đường đi lối về. # vers
  What a pity for the camellia: the bee already knows the way in and the way out. # vertaling
// Kiều volgt Sở Khanh de nacht in, câu ca. 1081–1082
- Ma đưa lối, quỷ dẫn đường, lại tìm những chốn đoạn trường mà đi. # vers
  Ghosts show the path and devils lead the way; again she seeks out the roads of heartbreak. # vertaling
}
->->

// Proef: het vers dat de huidige meters geven (testpaneel, en de controle speelt hiermee elke groep).
// Proef aan het ziekenbed (12.4 stap 7; het ziekenhuis zelf volgt in hoofdstuk 13): Thanh slaat het boek
// willekeurig open en leest voor. Hij legt de parallel met Kiều nooit uit.
=== test_kieu ===
The ward smells of disinfectant and jasmine tea. Thanh opens the worn copy of Truyện Kiều without looking.
Thanh (calm): Listen. Nguyễn Du knew everything.
-> kieu_vers ->
Thanh closes the book and keeps his hand on it. He does not say what he means.
-> END
