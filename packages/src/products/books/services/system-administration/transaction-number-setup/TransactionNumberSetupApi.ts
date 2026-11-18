import {
  transactionNumberSequencesControllerFindBootstrapV1,
  transactionNumberSequencesControllerUpdateV1,
} from "@gr8books/frontend/shared/generated/api/transaction-number-sequences/transaction-number-sequences";
import type {
  TransactionNumberSequenceResponseDto,
  UpdateTransactionNumberSequenceDto,
} from "@gr8books/frontend/shared/generated/api/gR8BooksNeoAPI.schemas";
import type { TransactionNumberSetupRecord } from "@gr8books/frontend/products/books/types/system-administration/transaction-number-setup/TransactionNumberSetupTypes";
import { ApiClient } from "@gr8books/frontend/shared/services/api/ApiClient";

export async function GetTransactionNumberSetupBootstrap() {
  const response = await transactionNumberSequencesControllerFindBootstrapV1();

  return {
    branches: response.branches.map((branch) => ({
      code: branch.code ?? "",
      id: String(branch.id),
      name: branch.name,
    })),
    setups: response.sequences.map(MapTransactionNumberSequence),
  };
}

export async function UpdateTransactionNumberSetup(setup: TransactionNumberSetupRecord) {
  const values = CreateTransactionNumberSetupPayload(setup);
  const response = await transactionNumberSequencesControllerUpdateV1(setup.moduleId, values);

  return MapTransactionNumberSequence(response.sequence);
}

export async function ResetTransactionNumberSetup(moduleId: number, startingNumber: number) {
  const response = await ApiClient.post<{
    message: string;
    sequence: TransactionNumberSequenceResponseDto;
  }>(`/system-administration/transaction-number-sequences/${moduleId}/reset`, {
    startingNumber,
  });

  return MapTransactionNumberSequence(response.data.sequence);
}

export async function GenerateTransactionNumber(moduleId: number, branchUnitId: number) {
  const response = await ApiClient.post<{ transactionNumber: string }>(
    `/system-administration/transaction-number-sequences/${moduleId}/generate`,
    { branchUnitId },
  );

  return response.data.transactionNumber;
}

export async function ValidateTransactionNumberStartingNumber(setup: TransactionNumberSetupRecord) {
  const response = await ApiClient.post<{
    available: boolean;
    candidate: string;
    message?: string;
  }>(
    `/system-administration/transaction-number-sequences/${setup.moduleId}/validate-starting-number`,
    CreateTransactionNumberSetupPayload(setup),
  );

  return response.data;
}

function CreateTransactionNumberSetupPayload(setup: TransactionNumberSetupRecord): UpdateTransactionNumberSequenceDto {
  const branchUnitIds = setup.branchIds.map((branchId) => Number(branchId)).filter(Number.isFinite);
  const branchUnitId = branchUnitIds[0];

  return {
    branchUnitId: Number.isFinite(branchUnitId) ? branchUnitId : undefined,
    branchUnitIds,
    currentNumber: setup.currentNumber,
    inputMode: setup.inputMode,
    moduleCode: setup.moduleCode,
    moduleName: setup.moduleName,
    padding: setup.padding,
    prefix: setup.prefix,
    suffix: setup.suffix,
    scope: setup.scope === "branch" ? "branch" : "all",
    startingNumber: setup.startingNumber,
    status: setup.status,
  };
}

function MapTransactionNumberSequence(sequence: TransactionNumberSequenceResponseDto): TransactionNumberSetupRecord {
  return {
    branchScoped: sequence.branchScoped,
    branchIds: sequence.scope === "all" ? [] : sequence.branchUnitIds.map((branchUnitId) => String(branchUnitId)),
    currentNumber: sequence.currentNumber,
    temporaryCurrentNumber: sequence.temporaryCurrentNumber,
    id: String(sequence.moduleId),
    inputMode: sequence.inputMode,
    moduleCode: sequence.moduleCode,
    moduleName: sequence.moduleName,
    padding: sequence.padding,
    moduleId: sequence.moduleId,
    prefix: sequence.prefix,
    suffix: sequence.suffix ?? "",
    scope: sequence.scope,
    startingNumber: sequence.startingNumber,
    status: sequence.status,
  };
}
