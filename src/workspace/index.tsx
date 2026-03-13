import { useUser } from '@clerk/react'
import React, { useContext, useEffect } from 'react'
import { Link, Outlet } from 'react-router-dom'
import { Button } from '../components/ui/button'
import { firebaseDb } from './../../config/firebaseConfig'
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { UserDetailContext } from './../../context/UserDetailContext'


function Workspace() {
  const { user, isLoaded } = useUser();
  const {userDetail, setUserDetail} = useContext(UserDetailContext);

  useEffect(() => {
    user && CreateNewUser();
  },[user])

  const CreateNewUser = async() => {
      if (user) {
      //If user already exist in DB
      const docRef = doc(firebaseDb, "users", user?.primaryEmailAddress?.emailAddress??'');
      const docSnap = await getDoc(docRef);

      if (docSnap.exists()) {
        console.log("Document data:", docSnap.data());
        setUserDetail(docSnap.data());
      } else {

        const data = {
            fullName: user?.fullName,
            email:user?.primaryEmailAddress?.emailAddress,
            createdAt: new Date(),
            credits: 2,
        }
        
        // Insert new user
        await setDoc(doc(firebaseDb,"users",
          user.primaryEmailAddress?.emailAddress??''),
          {
            ...data
          })
        setUserDetail(data);

      }
    }
  }
  
  if(!user && isLoaded) {
    return <div>Please sign in to access the workspace.
      <Link to="/">
        <Button>Sign In</Button>
      </Link>
    </div>
  }
  return (
    <div>Workspace

        <Outlet/>

    </div>
  )
}

export default Workspace