import os
import numpy as np
import arabic_reshaper
from bidi.algorithm import get_display
from PIL import Image, ImageDraw, ImageFont
if not hasattr(Image, 'ANTIALIAS'):
    Image.ANTIALIAS = Image.LANCZOS
from moviepy.editor import ImageClip, concatenate_videoclips
from pathlib import Path

# Caching for ImageDraw
def add_glass_text(img_path, title, subtitle):
    # Open image and resize to 1920x1080 keeping aspect ratio
    img = Image.open(img_path).convert("RGBA")
    
    # Calculate aspect ratio
    target_width, target_height = 1920, 1080
    img_ratio = img.width / img.height
    target_ratio = target_width / target_height

    if target_ratio > img_ratio:
        # It must be fixed by height
        resize_height = target_height
        resize_width = int(resize_height * img_ratio)
    else:
        resize_width = target_width
        resize_height = int(resize_width / img_ratio)

    img = img.resize((resize_width, resize_height), Image.LANCZOS)
    
    # Paste on black background
    background = Image.new("RGBA", (target_width, target_height), (8, 12, 24, 255))
    offset = ((target_width - resize_width) // 2, (target_height - resize_height) // 2)
    background.paste(img, offset)
    img = background

    # Create overlay for lower third (Glassmorphism)
    overlay = Image.new("RGBA", img.size, (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)
    
    rect_y0 = 850
    rect_y1 = 1080
    # Draw semi-transparent black rectangle
    draw.rectangle([0, rect_y0, 1920, rect_y1], fill=(10, 15, 30, 200))
    
    # Add top border glow
    draw.line([0, rect_y0, 1920, rect_y0], fill=(22, 119, 255, 255), width=2)

    # Prepare Arabic text
    title_reshaped = get_display(arabic_reshaper.reshape(title))
    subtitle_reshaped = get_display(arabic_reshaper.reshape(subtitle))

    # Try to load a font, fallback to default if not found
    try:
        font_title = ImageFont.truetype("arialbd.ttf", 60)
        font_subtitle = ImageFont.truetype("arial.ttf", 40)
    except:
        font_title = ImageFont.load_default()
        font_subtitle = ImageFont.load_default()

    # Draw Title
    title_bbox = draw.textbbox((0,0), title_reshaped, font=font_title)
    title_w = title_bbox[2] - title_bbox[0]
    draw.text(((1920 - title_w) / 2, 880), title_reshaped, font=font_title, fill=(255, 255, 255, 255))

    # Draw Subtitle
    sub_bbox = draw.textbbox((0,0), subtitle_reshaped, font=font_subtitle)
    sub_w = sub_bbox[2] - sub_bbox[0]
    draw.text(((1920 - sub_w) / 2, 960), subtitle_reshaped, font=font_subtitle, fill=(0, 184, 217, 255))

    # Merge
    final_img = Image.alpha_composite(img, overlay)
    return final_img.convert("RGB")

def main():
    print("Starting video rendering (V2 - Fast Transitions & No Audio)...")
    images_dir = Path(r"e:\نظام الصيانة\video_assets")
    output_path = r"C:\Users\Qursan\Desktop\SPMSDG_Showcase_V2.mp4"
    
    # Fetching the exact filenames for AI generated images
    files = list(images_dir.glob("*.jpg"))
    dev_img = next((f.name for f in files if f.name.startswith("dev_phases")), None)
    gen_img = next((f.name for f in files if f.name.startswith("futuristic_generator")), None)
    ai_room_img = next((f.name for f in files if f.name.startswith("ai_server_room")), None)
    gears_img = next((f.name for f in files if f.name.startswith("ai_gears_concept")), None)
    
    storyboard = [
        ("شاشة تسجيل الدخول .jpg", "SPMSDG", "مستقبل الصيانة الذكية للمولدات بين يديك"),
        (dev_img or "شاشة تسجيل الدخول .jpg", "مراحل التطوير المتقدمة", "نظام مبني بأحدث تقنيات الويب والذكاء الاصطناعي"),
        ("لوحة التحكم الرئيسية.jpg", "رؤية شاملة ولحظية", "مراقبة دقيقة لمؤشرات الأداء والحالة الصحية لجميع المولدات"),
        (gen_img or "المولدات .jpg", "محاكاة واقعية للمولدات", "تصميم صناعي ذكي يتفاعل مع القراءات الحية"),
        ("تقارير رسومات بيانية .jpg", "بيانات حية لا تنام", "قراءات دقيقة للحساسات مع استجابة فورية لأي تغير"),
        ("التنبؤ الذكي.jpg", "تنبؤات استباقية بالذكاء الاصطناعي", "النظام يحلل الأنماط ويتوقع الأعطال قبل حدوثها لحماية أصولك"),
        (gears_img or "التنبؤ الذكي.jpg", "خوارزميات التعلم العميق", "عقل إلكتروني يحلل التروس والمحركات اللحظية"),
        ("المولدات .jpg", "تحليل فردي وعميق", "سجل تاريخي وتحليل ذكي لكل مولد على حدة"),
        ("مهمة_صيانة.jpg", "جدولة الصيانة الوقائية", "إدارة ذكية لمهام الصيانة الدورية وتعيين الفنيين"),
        (ai_room_img or "التقارير الشهرية.jpg", "غرفة العمليات المركزية", "تحليل دائم للبيانات لجدولة الصيانة الاستباقية"),
        ("التقارير الشهرية.jpg", "إدارة العمليات بذكاء", "جدولة صيانة وقائية آلية وإدارة متكاملة لأوامر العمل"),
        ("المستخدمين و الصلاحيات.jpg", "أمان محلي وموثوقية تامة", "يعمل بنسبة 100% داخل شبكتك دون الحاجة للإنترنت"),
        ("شاشة تسجيل الدخول .jpg", "SPMSDG", "الكفاءة، الذكاء، والموثوقية.")
    ]
    
    clips = []
    
    for filename, title, sub in storyboard:
        img_path = images_dir / filename
        if not img_path.exists():
            print(f"Warning: {filename} not found, using a placeholder.")
            img = Image.new('RGB', (1920, 1080), color = 'black')
            img.save(img_path)
            
        pil_img = add_glass_text(img_path, title, sub)
        np_img = np.array(pil_img)
        
        # Duration reduced to 10 seconds for faster pacing
        clip = ImageClip(np_img).set_duration(10)
        # Faster zoom (from 1 to 1.15 over 10s) to give dynamic movement
        clip = clip.resize(lambda t: 1 + 0.015 * t) 
        clip = clip.set_position(('center', 'center'))
        # Crossfade for smooth but fast transitions
        clip = clip.crossfadein(1)
        clips.append(clip)
        
    print("Concatenating clips...")
    video = concatenate_videoclips(clips, padding=-1, method="compose")
    
    # No audio added
    
    video = video.fadeout(1)
    
    print(f"Writing video to {output_path}...")
    video.write_videofile(
        output_path,
        fps=24,
        codec="libx264",
        preset="ultrafast",
        threads=4
    )
    print("Done!")

if __name__ == "__main__":
    main()
