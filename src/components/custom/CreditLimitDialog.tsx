import React from 'react'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"
import { Link } from 'react-router-dom'
type Props = {
    openAlert: boolean,
    setOpenAlert: any
}

function CreditLimitDialog({openAlert, setOpenAlert}:Props) {
  return (
    <AlertDialog open={openAlert}>
    {/* <AlertDialogTrigger>Open</AlertDialogTrigger> */}
    <AlertDialogContent>
        <AlertDialogHeader>
        <AlertDialogTitle>Oops!</AlertDialogTitle>
        <AlertDialogDescription>
            You dont have any credits left, join unlimited project create plan. 
        </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
        <AlertDialogCancel onClick={()=>setOpenAlert(false)}>Cancel</AlertDialogCancel>
        <Link to={'/workspace/pricing'}>
            <AlertDialogAction>Pricing</AlertDialogAction>
        </Link>
        </AlertDialogFooter>
    </AlertDialogContent>
    </AlertDialog>
    )
}

export default CreditLimitDialog