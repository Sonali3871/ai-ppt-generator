import { StrictMode, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import {createBrowserRouter, RouterProvider} from "react-router-dom";
import Workspace from './workspace/index.tsx';

import { ClerkProvider } from '@clerk/react';
import { UserDetailContext } from './../context/UserDetailContext.tsx';
import Outline from './workspace/project/outline/index.tsx';
import Editor from './workspace/project/editor/index.tsx';
import Pricing from './workspace/pricing/index.tsx';

const router = createBrowserRouter([
  { path: "/", element: <App /> },
  {
    path: "/workspace", element: <Workspace /> ,
    children: [
      {path: 'project/:projectId/outline', element: <Outline />},
      {path: 'project/:projectId/editor', element: <Editor />},
      {path: 'pricing', element: <Pricing />},

    ]
  }
])

const PUBLISHABLE_KEY = import.meta.env.VITE_CLERK_PUBLISHABLE_KEY

if (!PUBLISHABLE_KEY) {
  throw new Error('Missing Publishable Key')
}

function Root(){
  const [useDetail, setUserDetail] = useState();
  return (
    <ClerkProvider publishableKey={PUBLISHABLE_KEY}>
      <UserDetailContext.Provider value ={{useDetail, setUserDetail}}>
      <RouterProvider router={router} />
      </UserDetailContext.Provider>
    </ClerkProvider>
  )
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
