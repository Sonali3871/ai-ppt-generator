import OutlineSection from '@/components/custom/OutlineSection'
import SliderFrame from '@/components/custom/SliderFrame'
import { firebaseDb, GeminiAiModel } from './../../../../config/firebaseConfig';
import { doc, getDoc } from 'firebase/firestore';
import React, { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import type { Project } from '../outline';

const SLIDER_PROMPT = `Generate HTML
(TailwindCSS + Flowbite UI + Lucide Icons)
code for a 16:9 ppt slider in Modern Dark
style.
{DESIGN_STYLE}. No responsive design; use a
fixed 16:9 layout for slides.
Use Flowbite component structure. Use
different layouts depending on content and
style.
Use TailwindCSS colors like primary, accent,
gradients, background, etc., and include
colors from {COLORS_CODE}.
MetaData for Slider: {METADATA}

- Ensure images are optimized to fit within
their container div and do not overflow.
- Use proper width/height constraints on
images so they scale down if needed to remain
inside the slide.
- Maintain 16:9 aspect ratio for all slides
and all media.
- Use CSS classes like 'object-cover' or
'object-contain' for images to prevent
stretching or overflow.
- Use grid or flex layouts to properly divide
the slide so elements do not overlap.

Generate Image if needed using:
'https://ik.imagekit.io/ikmedia/ik-genimg-
prompt-{imagePrompt}/{altImageName}.jpg'
Replace {imagePrompt} with relevant image
prompt and altImageName with a random image
name.

<!-- Slide Content Wrapper (Fixed 16:9 Aspect
Ratio) -->
<div class="w-[1280px] h-[720px] relative
overflow-hidden">
    <!-- Slide content here -->
</div>
Also do not add any overlay. Avoid this :
    <div class="absolute inset-0 bg-gradient-
to-br from-primary to-secondary opacity-20">
</div>

Return ONLY inner HTML inside the slide div.
Do NOT include:
<html>
<head>
<body>
</body>
</html>
 Make sure all content, including images, stays
within the main slide div and preserves the
16:9 ratio.`

const DUMMY_SLIDER = `
<div class="bg-gray-100 flex items-center justify-center min-h-screen p-4">
  
  <!-- Main Slide Container -->
  <div class="relative w-full max-w-screen-xl aspect-[16/9] bg-white text-[#1C1C1C] font-sans shadow-lg rounded-lg overflow-hidden">
    
    <!-- Background Image -->
    <div 
      class="absolute inset-0 bg-cover bg-center"
      style="background-image: url('https://ik.imagekit.io/ikmedia/ik-genimg-prompt-abstract-ai-impact-network-illustration/ai-impact-welcome-slide.jpg');"
    >
      <div class="absolute inset-0 bg-gradient-to-br from-white/90 to-[#EDEDED]/80"></div>
    </div>

    <!-- Content -->
    <div class="relative z-10 flex flex-col justify-between p-16 h-full">

      <!-- Main -->
      <div class="flex-grow flex items-center justify-center text-center">

        <div>

          <h1 class="text-6xl font-extrabold mb-4 leading-tight text-[#1C1C1C]">
            Welcome: Understanding the Impact of Artificial Intelligence
          </h1>

          <p class="text-3xl text-[#AAAAAA] mt-8 max-w-4xl mx-auto">
            This introductory slide welcomes the audience and introduces the core theme of how AI is transforming modern industries.
          </p>

        </div>

      </div>

      <!-- Footer -->
      <div class="flex justify-between items-end text-[#AAAAAA] text-xl">

        <div class="flex items-center space-x-3">

          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="30"
            height="30"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="2"
            stroke-linecap="round"
            stroke-linejoin="round"
            class="lucide lucide-presentation-icon"
          >
            <path d="M2 3h20" />
            <path d="M21 3v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V3" />
            <path d="m7 21 5-5 5 5" />
          </svg>

          <span class="font-medium">
            AI Transformation
          </span>

        </div>

        <span class="font-semibold text-[#1C1C1C]">
          Slide 1
        </span>

      </div>

    </div>

  </div>

</div>
`

function Editor() {

    const { projectId } = useParams();
    const [projectDetail, setProjectDetail] = useState<Project>();
    const [loading, setLoading] = useState(false);
    const [sliders, setSliders] = useState<any>([{code: DUMMY_SLIDER}]);
    const [isGenerated, setIsGenerated] = useState(false);

    useEffect(() => {
        if (projectId) {
            GetProjectDetail();
        }
    }, [projectId]);

    const GetProjectDetail = async () => {

        setLoading(true);

        const docRef = doc(firebaseDb, "projects", projectId ?? '');

        const docSnap: any = await getDoc(docRef);

        if (!docSnap.exists()) {
            setLoading(false);
            return;
        }

        console.log(docSnap.data());

        setProjectDetail(docSnap.data());

        setLoading(false);
    };

    useEffect(() => {

        if (
            projectDetail &&
            !projectDetail?.slides?.length &&
            !isGenerated
        ) {

            setIsGenerated(true);

            GenerateSlides();

        }

    }, [projectDetail]);

    const GenerateSlides = async () => {
    
      const prompt = SLIDER_PROMPT
          .replace(
              '{DESIGN_STYLE}',
              projectDetail?.designStyle?.designGuide ?? ''
          )
          .replace(
              '{COLORS_CODE}',
              JSON.stringify(projectDetail?.designStyle?.colors)
          )
          .replace(
              '{METADATA}',
              JSON.stringify(projectDetail?.outline[0])
          );

      try {

            console.log("CALLING GEMINI");

            const result = await GeminiAiModel.generateContent(prompt);

            console.log("RESULT:", result);

            const response = result.response;

            console.log("RESPONSE:", response);

            const text = await response.text();

            console.log("RAW TEXT:", text);

            const finalText = text
                .replace(/```html/g, '')
                .replace(/```/g, '')
                .replace(/<html[^>]*>/gi, '')
                .replace(/<\/html>/gi, '')
                .replace(/<head[^>]*>[\s\S]*?<\/head>/gi, '')
                .replace(/<body[^>]*>/gi, '')
                .replace(/<\/body>/gi, '')
                .trim();

            console.log("FINAL HTML:", finalText);

            setSliders([
                {
                    code: finalText
                }
            ]);

            console.log("SLIDER UPDATED");

        } catch (error) {

            console.log("GEMINI ERROR:", error);

        }};

    const updateSlideCode = (
        updatedCode: string,
        index: number
    ) => {

        const updatedSlides = [...sliders];

        updatedSlides[index].code = updatedCode;

        setSliders(updatedSlides);
    };

    return (
        <div className='grid grid-cols-5 p-10 gap-5'>

            <div className='col-span-2 h-screen overflow-auto'>

                {/* Outlines */}
                <OutlineSection
                    outline={projectDetail?.outline ?? []}
                    handleUpdateOutline={() => console.log()}
                    loading={loading}
                />

            </div>

            <div className='col-span-3 h-screen overflow-auto'>

                {/* Slides */}
                {sliders?.map((slide: any, index: number) => (

                    <SliderFrame
                        key={index}
                        slide={slide}
                        colors={projectDetail?.designStyle?.colors}
                        setUpdateSlider={(updatedCode: string) =>
                            updateSlideCode(updatedCode, index)
                        }
                    />

                ))}

            </div>

        </div>
    )
}

export default Editor