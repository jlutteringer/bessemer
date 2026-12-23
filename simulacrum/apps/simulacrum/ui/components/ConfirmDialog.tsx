'use client'

import * as React from 'react'
import { Button, Dialog, DialogActions, DialogContent, DialogContentText, DialogTitle } from '@mui/material'
import { Objects } from '@bessemer/cornerstone'

export type Confirmation = {
  title: string
  message: string
  action: string
  onConfirm: () => Promise<void>
}

/** Asks before doing something that can't easily be undone. Open while there is a confirmation. */
export const ConfirmDialog = ({
  confirmation,
  onConfirm,
  onClose,
}: {
  confirmation: Confirmation | null
  onConfirm: (confirmation: Confirmation) => void
  onClose: () => void
}) => {
  return (
    <Dialog
      open={Objects.isPresent(confirmation)}
      onClose={onClose}
    >
      <DialogTitle>{confirmation?.title}</DialogTitle>
      <DialogContent>
        <DialogContentText>{confirmation?.message}</DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose}>Cancel</Button>
        <Button
          color="error"
          onClick={() => Objects.isPresent(confirmation) && onConfirm(confirmation)}
        >
          {confirmation?.action}
        </Button>
      </DialogActions>
    </Dialog>
  )
}
