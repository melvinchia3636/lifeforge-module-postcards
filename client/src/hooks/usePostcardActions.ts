import { useForgeMutation } from '@lifeforge/api'
import { useModuleTranslation } from '@lifeforge/localization'
import { ConfirmationModal, useModalStore } from '@lifeforge/ui'

import ModifyPostcardModal from '@/components/modals/ModifyPostcardModal'
import { forgeAPI } from '@/manifest'
import type { Postcard } from '@/types'

export function usePostcardActions(
  postcard: Postcard,
  options?: {
    onEdit?: () => void
    onDeleted?: () => void
  }
) {
  const { open } = useModalStore()
  const { t } = useModuleTranslation()

  const deleteMutation = useForgeMutation(
    forgeAPI.entries.remove.input({ id: postcard.id }),
    {
      action: 'delete',
      queryKey: forgeAPI.key
    }
  )

  const handleEdit = () => {
    options?.onEdit?.()
    open(ModifyPostcardModal, {
      type: 'update',
      initialData: postcard
    })
  }

  const handleDelete = () => {
    open(ConfirmationModal, {
      title: t('deleteConfirm.deleteTitle'),
      description: t('deleteConfirm.deleteDescription'),
      confirmationButton: 'delete',
      onConfirm: async () => {
        await deleteMutation.mutateAsync(undefined)
        options?.onDeleted?.()
      }
    })
  }

  return { handleEdit, handleDelete }
}
