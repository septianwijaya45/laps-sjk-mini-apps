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
            'from_cases_index' => ['sometimes', 'boolean'],
            'filter_search' => ['sometimes', 'nullable', 'string', 'max:255'],
            'filter_status' => ['sometimes', 'nullable', 'string', 'max:30'],
            'filter_page' => ['sometimes', 'nullable', 'integer', 'min:1'],
            'inline_case_id' => ['sometimes', 'integer'],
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

    protected function getRedirectUrl(): string
    {
        if ($this->boolean('from_cases_index')) {
            /** @var LegalCase $legalCase */
            $legalCase = $this->route('case');

            return route('cases.index', array_filter([
                'selected_case' => $legalCase->id,
                'search' => $this->input('filter_search'),
                'status' => $this->input('filter_status'),
                'page' => $this->input('filter_page'),
            ], fn ($value) => $value !== null && $value !== ''));
        }

        return parent::getRedirectUrl();
    }
}