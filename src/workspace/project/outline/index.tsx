import SlidersStyle, { type DesignStyle } from '@/components/custom/SlidersStyle';
import { firebaseDb, GeminiAiModel } from './../../../../config/firebaseConfig';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import React, { useContext, useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import OutlineSection from '@/components/custom/OutlineSection';
import { ArrowRight, Loader, Loader2Icon, Merge } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { UserDetailContext } from './../../../../context/UserDetailContext';
import CreditLimitDialog from '@/components/custom/CreditLimitDialog';
import { useAuth } from '@clerk/react';

const OUTLINE_PROMPT = `
Generate a PowerPoint slide outline for the topic (userInput}". Create {noOfSliders} slides in total. Each slide should include a topic name and a 2-line descriptive outline that clearly explains what content the slide will cover.
Include the following structure:
The first slide should be a Welcome screen.
The second slide should be an Agenda screen.
The final slide should be a Thank You screen.
Return the response only in JSON format, following this schema:
[
  {
    "slideNo": "",
    "slidePoint": "",
    "outline": ""
  }
]`

const DUMMY_OUTLINE = 
[
  {
    "slideNo": "1",
    "slidePoint": "Welcome to the Presentation on Artificial Intelligence",
    "outline": "This opening slide welcomes the audience and introduces the primary subject of Artificial Intelligence. It establishes the professional tone for the session and identifies the speaker."
  },
  {
    "slideNo": "2",
    "slidePoint": "Agenda",
    "outline": "This slide provides a comprehensive roadmap of the presentation topics, including AI fundamentals, applications, and ethical concerns. It ensures the audience knows what to expect throughout the session."
  },
  {
    "slideNo": "3",
    "slidePoint": "Introduction to Artificial Intelligence",
    "outline": "This slide defines what AI is and provides a brief history of its evolution from conceptual theory to modern reality. It clarifies the distinction between Narrow AI and General AI for foundational understanding."
  },
  {
    "slideNo": "4",
    "slidePoint": "Core Technologies and Machine Learning",
    "outline": "This section dives into the technical drivers of AI, focusing on machine learning, deep learning, and neural networks. It explains how these technologies allow systems to learn from data patterns without explicit programming."
  },
  {
    "slideNo": "5",
    "slidePoint": "Real-World Applications and Use Cases",
    "outline": "This slide highlights the practical impact of AI across various industries such as healthcare, finance, and autonomous transportation. It showcases how AI is currently solving complex problems and improving efficiency."
  },
  {
    "slideNo": "6",
    "slidePoint": "Ethical Considerations and Future Trends",
    "outline": "This slide addresses critical issues like algorithmic bias, data privacy, and the impact of AI on the workforce. It also explores emerging trends and the potential long-term trajectory of intelligent systems."
  },
  {
    "slideNo": "7",
    "slidePoint": "Thank You",
    "outline": "The final slide expresses gratitude to the audience for their time and attention. It includes contact details and opens the floor for a question-and-answer session to conclude the presentation."
  }
]


export type Project={
  userInputPrompt:string,
  projectId:string,
  createdAt:string,
  noOfSliders:string,
  outline:Outline[],
  slides: any[],
  designStyle: DesignStyle
}

export type Outline={
  slideNo: string,
  slidePoint: string,
  outline: string
}

// export type DesignStyle = {
//   colors: any,
//   designGuide: string,
//   styleName: string
// }

function Outline() {
  const {projectId}=useParams();
  const [projectDetail, setProjectDetail] = useState<Project|null>();
  const [loading, setLoading] = useState(false);
  const [UpdateDbLoading, setUpdateDbLoading] = useState(false);
  const {userDetail, setUserDetail} = useContext(UserDetailContext);
  const [outline, setOutline] = useState<Outline[]>(DUMMY_OUTLINE);
  const [selectedStyle, setSelectedStyle] = useState<DesignStyle>();
  const [openAlert, setOpenAlert] = useState(false);
  const navigate = useNavigate();
  const {has} = useAuth();
  const hasUnlimlitedAccess = has && has({ plan: 'unlimlited' });

  useEffect(()=>{
    projectId && GetProjectDetail()
  },[projectId])

  const GetProjectDetail=async()=>{
    const docRef = doc(firebaseDb,"projects",projectId??'');
    const docSnap : any=await getDoc(docRef);

    if(!docSnap.exists()){
      return;
    }
    console.log(docSnap.data())
    setProjectDetail(docSnap.data());
    if(!docSnap.data()?.outline){
      GenerateSlidersOutline(docSnap.data())
    }
  }

  const GenerateSlidersOutline = async(projectData:Project)=>{
    setLoading(true);
    // Provide a prompt that contains text
    const prompt = OUTLINE_PROMPT
    .replace('{userInput}',projectData?.userInputPrompt)
    .replace('{noOfSliders}',projectData?.noOfSliders)

    // To generate text output, call generateContent with the text input
    const result = await GeminiAiModel.generateContent(prompt);

    const response = result.response;
    const text = response.text();
    console.log(text);
    const rawJson = text.replace('```json','').replace('```','');
    const JSONData = JSON.parse(rawJson);
    setOutline(JSONData);
    setLoading(false);
  }

  const handleUpdateOutline=(index:string, value:Outline)=>{
    setOutline((prev)=>
      prev.map((item)=>
        item.slideNo===index?{...item, ...value}:item
      )
    )
  }

  const onGenerateSlider= async () => {

    if(userDetail?.credits<=0 && !hasUnlimlitedAccess)
    {
      //Alert dialog
      setOpenAlert(true);
      return ;
    }

    setUpdateDbLoading(true);
    //update db
    await setDoc(doc(firebaseDb,'projects',projectId ?? ''),{
      designStyle: selectedStyle,
      outline: outline
    },{
      merge: true
    })

    !hasUnlimlitedAccess && await setDoc(doc(firebaseDb, "users",userDetail?.email??''),
      {
        credits: userDetail?.credits-1
      },{
        merge: true
      })

      !hasUnlimlitedAccess && setUserDetail((prev: any)=>({
        ...prev,
        credits: userDetail?.credits-1
      }))

    setUpdateDbLoading(false);

    //Navigate to slider Editor
    
  }

  return (
    <div className='flex justify-center mt-20'>
      <div className='max-w-3xl w-full'>
        <h2 className='font-bold text-2xl'>Settings and Slider Outline</h2>
        <SlidersStyle selectStyle={(value:DesignStyle)=>setSelectedStyle(value)}/>
        <OutlineSection loading={loading} outline={outline || []}
        handleUpdateOutline={(index:string, value:Outline)=>handleUpdateOutline(index,value)}/>
      </div>
      <Button size={'lg'} className='fixed bottom-6 
        transform left-1/2 -translate-x-1/2'
          onClick={onGenerateSlider}
          disabled={UpdateDbLoading || loading}
        >
          {UpdateDbLoading && <Loader2Icon className='animate-spin'/>}
          Generate Sliders <ArrowRight />

      </Button>

      <CreditLimitDialog openAlert={openAlert} setOpenAlert={setOpenAlert}/>

    </div>
  )
}

export default Outline