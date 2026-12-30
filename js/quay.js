// Quay video: trình duyệt ghi lại chính thẻ này, cắt đúng khung sổ rồi lưu thành một file.
(() => {
  "use strict";
  const $ = (id) => document.getElementById(id), wait = (ms) => new Promise((r) => setTimeout(r, ms));
  const say = (t) => { const e = $("bao"); e.textContent = t; e.hidden = !t; clearTimeout(say.t); if (t) say.t = setTimeout(() => (e.hidden = true), 9000); };
  const type = () => ["video/mp4;codecs=avc1.640033,mp4a.40.2", "video/mp4;codecs=avc1.640028,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm"].find((t) => window.MediaRecorder && MediaRecorder.isTypeSupported(t));
  const can = !!(navigator.mediaDevices?.getDisplayMedia && window.MediaRecorder && type());
  const Q = (window.QUAY = { dung: null });
  if (!can) { $("bRec").hidden = true; return; }

  $("bRec").onclick = async () => {
    const B = window.SOBOOK; if (!B || B.playing() || Q.dung) return;
    const id = $("sPlay").value; let cap;
    try {
      cap = await navigator.mediaDevices.getDisplayMedia({ video: { frameRate: { ideal: 60 }, cursor: "never" }, audio: true, preferCurrentTab: true, selfBrowserSurface: "include", surfaceSwitching: "exclude", monitorTypeSurfaces: "exclude" });
    } catch { say("Chưa quay được vì trình duyệt chưa được phép ghi thẻ này. Bấm Quay video lần nữa rồi chọn Chia sẻ."); return; }
    const track = cap.getVideoTracks()[0], surface = track.getSettings().displaySurface;
    if (surface && surface !== "browser") { cap.getTracks().forEach((t) => t.stop()); say("Hãy chọn đúng thẻ đang mở cuốn sổ, không chọn cửa sổ hay toàn màn hình."); return; }
    document.body.classList.add("playing"); await wait(900);            // chờ thanh thông báo của trình duyệt hiện xong
    document.body.classList.remove("playing");
    const video = document.createElement("video"); video.srcObject = cap; video.muted = true; await video.play();
    const doc = B.stage.offsetWidth < B.stage.offsetHeight, cv = document.createElement("canvas"); cv.width = doc ? 1080 : 1920; cv.height = doc ? 1920 : 1080;
    const c = cv.getContext("2d", { alpha: false }); c.imageSmoothingQuality = "high"; let live = true;
    const draw = () => {
      if (!live) return;
      const r = B.stage.getBoundingClientRect(), k = video.videoWidth / innerWidth, ar = cv.width / cv.height;
      let w = r.width, h = r.height; if (w / h > ar) w = h * ar; else h = w / ar;
      c.drawImage(video, (r.left + (r.width - w) / 2) * k, (r.top + (r.height - h) / 2) * k, w * k, h * k, 0, 0, cv.width, cv.height);
      video.requestVideoFrameCallback ? video.requestVideoFrameCallback(draw) : requestAnimationFrame(draw);
    };
    draw();
    const out = cv.captureStream(60), own = window.CANH.luong(), tabAudio = window.SO?.nhac && cap.getAudioTracks()[0];   // có nhạc nền thì lấy tiếng của cả thẻ, không thì lấy thẳng tiếng của sổ
    if (tabAudio) out.addTrack(tabAudio); else if (own) out.addTrack(own.getAudioTracks()[0]);
    const mime = type(), rec = new MediaRecorder(out, { mimeType: mime, videoBitsPerSecond: 18e6, audioBitsPerSecond: 192e3 }), parts = [];
    let huy = false;
    rec.ondataavailable = (e) => e.data.size && parts.push(e.data);
    const saved = new Promise((r) => (rec.onstop = r));
    Q.dung = () => { huy = true; B.stop(); };
    track.onended = () => Q.dung?.();
    rec.start(1000);
    await B.play(id);
    rec.stop(); await saved; live = false; Q.dung = null; cap.getTracks().forEach((t) => t.stop());
    if (huy) return say("Đã dừng quay, chưa lưu video.");
    const ext = mime.includes("mp4") ? "mp4" : "webm", a = document.createElement("a"), url = URL.createObjectURL(new Blob(parts, { type: mime.split(";")[0] }));
    a.href = url; a.download = `so-ky-niem-${id || "ca-cuon"}.${ext}`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 60000);
    say(`Đã lưu ${a.download} vào thư mục Tải xuống.`);
  };
})();
