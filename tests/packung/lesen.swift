// Apples Texterkennung (Vision), Ausgabe wie beim Plugin @capgo/capacitor-ocr. Aufruf: swift lesen.swift <ordner>
import AppKit
import Vision
let dir = CommandLine.arguments[1]; var alle: [String: Any] = [:]
for f in try! FileManager.default.contentsOfDirectory(atPath: dir).sorted() where f.hasSuffix(".png") {
  let im = NSImage(contentsOfFile: dir + "/" + f)!; var r = CGRect.zero; let cg = im.cgImage(forProposedRect: &r, context: nil, hints: nil)!
  let W = Double(cg.width), H = Double(cg.height), q = VNRecognizeTextRequest(); q.recognitionLevel = .accurate; q.usesLanguageCorrection = false
  try! VNImageRequestHandler(cgImage: cg, options: [:]).perform([q])
  func box(_ b: CGRect) -> [String: Double] { ["left": b.minX * W, "top": (1 - b.maxY) * H, "width": b.width * W, "height": b.height * H] }
  let lines: [[String: Any]] = (q.results ?? []).compactMap { o in
    guard let c = o.topCandidates(1).first else { return nil }; var el: [[String: Any]] = []; let s = c.string; var a: String.Index? = nil
    func add(_ x: String.Index, _ y: String.Index) { if let b = try? c.boundingBox(for: x..<y) { el.append(["text": String(s[x..<y]), "boundingBox": box(b.boundingBox)]) } }
    for i in s.indices { if s[i].isWhitespace { if let x = a { add(x, i); a = nil } } else if a == nil { a = i } }; if let x = a { add(x, s.endIndex) }
    return ["text": s, "confidence": Double(c.confidence), "boundingBox": box(o.boundingBox), "elements": el] }
  alle[String(f.dropLast(4))] = [["text": "", "lines": lines]]
}
try! JSONSerialization.data(withJSONObject: alle).write(to: URL(fileURLWithPath: dir + "/gelesen.json"))
