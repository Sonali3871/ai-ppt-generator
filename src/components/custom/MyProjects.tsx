import React, { useEffect, useState } from 'react'
import { Button } from '../ui/button'
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty"
import { ArrowRightIcon, FolderIcon } from 'lucide-react'
import type { project } from './../../workspace/project/outline'
import { collection, getDocs, query, where } from 'firebase/firestore'
import { firebaseDb } from './../../../config/firebaseConfig'
import { useUser } from '@clerk/react'
import PPT_ICON from './../../assets/ppt.png'
import moment from 'moment'
import { Link } from 'react-router-dom'

function MyProjects() {

  const [projects, setProjects] = useState<project[]>([]);
  const {user} = useUser();

  useEffect(()=>{
    user && GetProjects();
  },[user])

  const GetProjects = async()=>{
    const q = query(collection(firebaseDb, "projects"), 
    where("createdBy", "==",user?.primaryEmailAddress?.emailAddress??'' ));
    const querySnapshot = await getDocs(q);
    querySnapshot.forEach((doc) => {
      // doc.data() is never undefined for query doc snapshots
      console.log(doc.id, " => ", doc.data());
      setProjects((prev: any)=>[...prev, doc.data()])
    });
  }

  const FormatDate = (timestamp: any)=>{
    const formatDate = moment(timestamp).fromNow();
    return formatDate;
  }

  return (
    <div className='mx-32 mt-20'>
        <div className='flex justify-between items-center'>
            <h2 className='font-bold text-2xl'>My Projects</h2>
            <Button>+ Create New Project</Button>
        </div>
        <div>
          {!projects?.length ? <Empty>
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <FolderIcon />
              </EmptyMedia>
              <EmptyTitle>No Projects Yet</EmptyTitle>
              <EmptyDescription>
                You haven&apos;t created any projects yet. Get started by creating
                your first project.
              </EmptyDescription>
            </EmptyHeader>
            <EmptyContent className="flex-row justify-center gap-2">
              <Button>Create Project</Button>
              {/* <Button variant="outline">Import Project</Button> */}
            </EmptyContent>
            <Button
              variant="link"
              asChild
              className="text-muted-foreground"
              size="sm"
            >
              <a href="#">
                Learn More <ArrowRightIcon />
              </a>
            </Button>
          </Empty>

            : <div className='grid grid-cols-2 gap-5 md:grid-cols-3 lg:grid-cols-4'>
              {projects.map((project, index)=>(
                <Link to={'/workspace/project/'+ project.projectId + '/editor'}>
                  <div key={index} className='p-4 border rounded-2xl shadow mt-3 space-y-1'>
                    <img src={PPT_ICON} width={50} height={50} />
                    <h2 className='font-bold text-lg'>{project?.userInputPrompt}</h2>
                    <h2 className='text-red-600'>Total {project?.slides?.length} Slides</h2>
                    <p className='text-gray-500'>{FormatDate(project?.createdAt)}</p>
                  </div>
                </Link>
              ))}
            </div>}
        </div>
    </div>
  )
}

export default MyProjects