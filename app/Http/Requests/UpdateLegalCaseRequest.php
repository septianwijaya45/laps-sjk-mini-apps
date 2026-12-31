<?php

namespace App\Http\Requests;

use App\Models\LegalCase;
use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Validation\Rule;

class UpdateLegalCaseRequest extends FormRequest
{
    public function authorize(): bool
    {
        /** @var LegalCase $legalCase */
        $legalCase = $this->route('case');

        return $this->user()->can('update', $legalCase);
    }

    /**
     * @return array<string, mixed>
     */
    public function rules(): array
    {
        /** @var LegalCase $legalCase */
        $legalCase = $this->route('case');

        return [
            'case_number' => [
                'required',
                'string',
                'max:50',
                Rule::unique('cases', 'case_number')->ignore($legalCase->id),
            ],
            'title' => ['required', 'string', 'max:255'],
            'parties' => ['required', 'string', 'max:2000'],
        ];
    }

    /**
     * @return array<string, string>
     */
    public function messages(): array
    {
        return [
            'case_number.unique' => 'Nomor perkara sudah digunakan.',
        ];
    }
}