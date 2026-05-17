import React, { useContext } from 'react'
import logo from '../../assets/logo.png'
import { Button } from '../ui/button'
import { SignInButton, useAuth, UserButton, useUser } from '@clerk/react'
import { Link, useLocation } from 'react-router-dom';
import { Gem } from 'lucide-react';
import { UserDetailContext } from './../../../context/UserDetailContext';

const MenuOptions = [
  {
    name: 'Workspace',
    path: '/workspace'
  },
  {
    name: 'Pricing',
    path: '/workspace/pricing'
  }
]

function Header() {
  const {user} = useUser();
  const location = useLocation();
  const {userDetail, setUserDetail} = useContext(UserDetailContext);
  console.log (location.pathname);
  const {has} = useAuth();
  const hasUnlimlitedAccess = has && has({ plan: 'unlimlited' });
  console.log("hasUnlimitedAccess", hasUnlimlitedAccess)

  return (
    <div className='flex items-center justify-between px-10 shadow'>
      <img src={logo} alt="logo" width={130} height={130} />
      <ul className='flex gap-10'>
        {MenuOptions.map((menu,index)=>(
          <Link to={menu.path} key={index} className=''>
            <h2>{menu.name}</h2>
          </Link>
        ))}

      </ul>

      {!user? 
        <SignInButton mode="modal">
          <Button>Get Started</Button>
        </SignInButton>
      : <div className='flex gap-5 items-center'>
          <UserButton/>
          {location.pathname.includes('workspace')?
            !hasUnlimlitedAccess && <div className='flex gap-2 items-center p-2 px-3 bg-orange-100 rounded-2xl'>
              <Gem /> {userDetail?.credits ?? 0}
            </div>:
              <Link to = "/workspace">
              <Button>Go to Workspace</Button>
            </Link>
          }
        </div>}
    </div>
  )
}

export default Header