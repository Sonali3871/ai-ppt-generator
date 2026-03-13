import React from 'react'
import logo from '../../assets/logo.png'
import { Button } from '../ui/button'
import { SignInButton, UserButton, useUser } from '@clerk/react'
import { Link } from 'react-router-dom';

function Header() {
  const {user} = useUser();
  return (
    <div className='flex items-center justify-between px-10 shadow'>
      <img src={logo} alt="logo" width={130} height={130} />
      {!user? 
        <SignInButton mode="modal">
          <Button>Get Started</Button>
        </SignInButton>
      : <div className='flex gap-5 items-center'>
          <UserButton/>
          <Link to = "/workspace">
            <Button>Go to Workspce</Button>
          </Link>
        </div>}
    </div>
  )
}

export default Header