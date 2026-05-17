import React, { useEffect, useRef, useState } from 'react'
import { firebaseDb, GeminiAiModel } from './../../../config/firebaseConfig'
import { doc, setDoc } from 'firebase/firestore';
import { useParams } from 'react-router-dom';
import FloatingActionTool from './FloatingActionTool';

const HTML_DEFAULT = `<!DOCTYPE html>
<html lang="en">

<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<meta name="description" content="AI Website Builder - Modern TailwindCSS + Flowbite Template">
<title>AI Website Builder</title>

<!-- Tailwind CSS -->
<script src="https://cdn.tailwindcss.com"></script>

<!-- Custom Tailwind Config for Colors -->
<script>
tailwind.config = {
  theme: {
    extend: {
      colors: {colorCodes},
      backgroundImage: {
        gradient: 'linear-gradient(90deg, #6366F1 0%, #10B981 100%)',
      },
    },
  },
};
</script>

<!-- Flowbite CSS & JS -->
<link
  href="https://cdnjs.cloudflare.com/ajax/libs/flowbite/2.3.0/flowbite.min.css"
  rel="stylesheet"
/>

<script src="https://cdnjs.cloudflare.com/ajax/libs/flowbite/2.3.0/flowbite.min.js"></script>

<!-- Chart.js -->
<script src="https://cdn.jsdelivr.net/npm/chart.js"></script>

<style>
body{
  margin:0;
  padding:0;
  overflow:hidden;
}
</style>

</head>

<body>

{code}

</body>

</html>
`

type props = {
    slide: { code: string },
    colors: any,
    setUpdateSlider: any
}

function SliderFrame({ slide, colors, setUpdateSlider }: props) {

    const { projectId } = useParams();
    const FINAL_CODE = HTML_DEFAULT
        .replace("{colorCodes}", JSON.stringify(colors))
        .replace("{code}", slide?.code);

    const iframeRef = useRef<any>(null);
    const [loading, setLoading] = useState(false);
    const selectedElRef = useRef<HTMLElement | null>(null);
    const [cardPosition, setCardPosition] = useState<{ x: number, y: number } | null>(null)
    useEffect(() => {
        if (!iframeRef.current) return;
        const iframe = iframeRef.current;
        const doc = iframeRef.current.contentDocument;
        if (!doc) return;

        // Write the HTML inside the iframe
        doc.open();
        doc.write(FINAL_CODE);
        doc.close();

        // Allow iframe to capture keyboard events
        //doc.body.setAttribute("tabindex", "0");

        let hoverEl: HTMLElement | null = null;
        let selectedEl: HTMLElement | null = null;

        const handleMouseOver = (e: MouseEvent) => {
            if (selectedEl) return;
            const target = e.target as HTMLElement;
            if (hoverEl && hoverEl !== target) hoverEl.style.outline = "";
            hoverEl = target;
            hoverEl.style.outline = "2px dotted blue";
        };

        const handleMouseOut = () => {
            if (selectedEl) return;
            if (hoverEl) {
                hoverEl.style.outline = "";
                hoverEl = null;
            }
        };

        const handleClick = (e: MouseEvent) => {
            e.stopPropagation(); //  allow editing text inside
            const target = e.target as HTMLElement;

            if (selectedEl && selectedEl !== target) {
                selectedEl.style.outline = "";
                selectedEl.removeAttribute("contenteditable")
            }

            selectedEl = target;

            selectedElRef.current = target;

            if (selectedEl && selectedEl !== target) {
                selectedEl.style.outline = "";
                selectedEl.removeAttribute("contenteditable");
            }

            selectedEl = target;
            selectedEl.style.outline = "2px solid blue";
            selectedEl.setAttribute("contenteditable", "true");
            selectedEl.focus();

            console.log("Selected element:", selectedEl);
            // Attach blur event dynamically
            // selectedEl?.addEventListener("blur", handleBlur);

            // Calculate position relative to iframe container
            const rect = target.getBoundingClientRect();
            const iframeRect = iframe.getBoundingClientRect();

            setCardPosition({
                x: iframeRect.left + rect.left + rect.width / 2,
                y: iframeRect.top + rect.bottom
            })
        };

        const handleBlur = () => {
            if (selectedEl) {
                console.log("Final edited element:", selectedEl.outerHTML);
                const updatedSliderCode = iframe.contentDocument?.body?.innerHTML
                console.log(updatedSliderCode);
                setUpdateSlider(updatedSliderCode)
            }
        };

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape" && selectedEl) {
                selectedEl.style.outline = "";
                selectedEl.removeAttribute("contenteditable");
                selectedEl.removeEventListener("blur", handleBlur);
                selectedEl = null;
            }
        };

        //  Wait for DOM content to be ready
        doc.addEventListener("DOMContentLoaded", () => {
            doc.body?.addEventListener("mouseover", handleMouseOver);
            doc.body?.addEventListener("mouseout", handleMouseOut);
            doc.body?.addEventListener("click", handleClick);
            doc.body?.addEventListener("keydown", handleKeyDown);
        });

        //  Cleanup listeners on unmount
        return () => {
            doc.body?.removeEventListener("mouseover", handleMouseOver);
            doc.body?.removeEventListener("mouseout", handleMouseOut);
            doc.body?.removeEventListener("click", handleClick);
            doc.body?.removeEventListener("keydown", handleKeyDown);
        };
    }, [slide?.code]);

    const handleAiSectionChange = async (userAiPrompt: string) => {
        setLoading(true);
        const selectedEl = selectedElRef.current;
        const iframe = iframeRef.current;

        if (!selectedEl || !iframe) return;

        // Get the current HTML of the selected element
        const oldHTML = selectedEl.outerHTML;

        // Build AI prompt
        const prompt = `
        Regenerate or rewrite the following HTML code based on this user instruction.
        If user asked to change the image/regenerate the image then make sure to use Imagekit.
        'https://ik.imagekit.io/ikmedia/ik-genimg-prompt-{imagePrompt}/{altImageName}.jpg'
        Replace {imagePrompt} with relevant image prompt and altImageName with a random image name.
        if user want to crop image, or remove background or scale image or optimize image then add image kit ai transformation
        by providing ?tr=e-auto,<other transformation> etc.
        "User Instruction is :${userAiPrompt}"
        HTML Code:
        ${oldHTML}
        `;

        try {
            const result = await GeminiAiModel.generateContent(prompt);
            const newHTML = (await result.response.text()).trim();

            //  Replace only the selected element
            const tempDiv = iframe.contentDocument?.createElement("div");
            if (tempDiv) {
                tempDiv.innerHTML = newHTML;
                const newNode = tempDiv.firstElementChild;

                if (newNode && selectedEl.parentNode) {
                    selectedEl.parentNode.replaceChild(newNode, selectedEl);
                    selectedElRef.current = newNode as HTMLElement;
                    console.log(" Element replaced successfully");

                    const updatedSliderCode = iframe.contentDocument?.body?.innerHTML || newHTML
                    console.log(updatedSliderCode);
                    setUpdateSlider(updatedSliderCode)
                }
            }
        } catch (err) {
            console.error("AI generation failed:", err);
        }

        setLoading(false);
    }

    //  Save slides to Firebase
    const SaveAllSlides = async (updatedSlides: any[]) => {
        if (!projectId) return;
        await setDoc(
            doc(firebaseDb, "projects", projectId),
            {
                slides: updatedSlides },
            { merge: true }
        );
        console.log(" Slides updated to Firestore");
    };

    return (
        <div className='mb-5'>
            <iframe
                ref={iframeRef}
                className='w-[1280px] h-[720px] border-0 rounded-2xl scale-[0.65] origin-top-left'
                sandbox='allow-scripts allow-same-origin allow-modals allow-forms allow-popups'
            />

            <FloatingActionTool position={cardPosition}
                onClose={() => setCardPosition(null)}
                loading={loading}
                handleAiChange={(value: string) => handleAiSectionChange(value)}
            />
        </div>
    )
}

export default SliderFrame