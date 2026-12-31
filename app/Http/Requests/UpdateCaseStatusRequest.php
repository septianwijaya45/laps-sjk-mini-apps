<?php

namespace App\Http\Requests;

use App\Enums\CaseStatus;
use App\Models\LegalCase;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateCaseStatusRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var LegalCase $legalCase */
        $legalCase = $this->route('case');

        return $this->user()->can('updateStatus', $legalCase);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'new_status' => ['required', Rule::enum(CaseStatus::class)],
            'notes' => ['required', 'string', 'min:3', 'max:2000'],
            'is_public' => ['sometimes', 'boolean'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'notes.required' => 'Catatan perubahan wajib diisi.',
            'notes.min' => 'Catatan perubahan minimal 3 karakter.',
        ];
    }
}