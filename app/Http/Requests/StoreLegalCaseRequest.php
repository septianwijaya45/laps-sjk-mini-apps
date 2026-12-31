<?php

namespace App\Http\Requests;

use App\Models\LegalCase;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class StoreLegalCaseRequest extends FormRequest
{
    public function authorize(): bool
    {
        return $this->user()->can('create', LegalCase::class);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        return [
            'case_number' => ['required', 'string', 'max:50', Rule::unique('cases', 'case_number')],
            'title' => ['required', 'string', 'max:255'],
            'parties' => ['required', 'string', 'max:2000'],
            'registered_at' => ['nullable', 'date'],
            'registration_notes' => ['nullable', 'string', 'max:2000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'case_number.unique' => 'Nomor perkara sudah digunakan.',
            'case_number.required' => 'Nomor perkara wajib diisi.',
        ];
    }
}