'use client';

import { useState, useEffect } from 'react';

interface CURPInputProps {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  className?: string;
}

export default function CURPInput({ value, onChange, required = false, className = '' }: CURPInputProps) {
  const [isValid, setIsValid] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [formattedValue, setFormattedValue] = useState('');

  // Mexican CURP validation pattern
  const CURP_PATTERN = /^[A-Z]{4}\d{6}[HM][A-Z]{5}[A-Z0-9]{2}$/;
  
  // Valid characters for Mexican CURP
  const VALID_CHARS = /^[A-Z0-9]*$/;

  // Mexican states codes
  const STATE_CODES = [
    'AS', 'BC', 'BS', 'CC', 'CS', 'CH', 'CL', 'CM', 'DF', 'DG', 'GT', 'GR', 'HG', 'JC', 'MC', 'MN', 'MS', 'NT', 'NL', 'OC', 'PL', 'QT', 'QR', 'SP', 'SL', 'SR', 'TC', 'TL', 'TS', 'VZ', 'YN', 'ZS'
  ];

  // Validate Mexican CURP
  const validateCURP = (curp: string) => {
    if (!curp) {
      setIsValid(true);
      setErrorMessage('');
      return true;
    }

    const cleanCURP = curp.toUpperCase().trim();
    
    // Check if contains only valid characters
    if (!VALID_CHARS.test(cleanCURP)) {
      setIsValid(false);
      setErrorMessage('La CURP solo puede contener letras y números');
      return false;
    }

    // Check length (must be exactly 18 characters)
    if (cleanCURP.length !== 18) {
      setIsValid(false);
      setErrorMessage('La CURP debe tener exactamente 18 caracteres');
      return false;
    }

    // Check if it matches the pattern
    if (!CURP_PATTERN.test(cleanCURP)) {
      setIsValid(false);
      setErrorMessage('Formato de CURP inválido');
      return false;
    }

    // Validate specific parts
    const birthDate = cleanCURP.substring(4, 10); // YYMMDD
    const gender = cleanCURP.substring(10, 11); // H or M
    const state = cleanCURP.substring(11, 13); // State code
    const checkDigit = cleanCURP.substring(16, 17); // Check digit

    // Validate date
    const year = parseInt(birthDate.substring(0, 2));
    const month = parseInt(birthDate.substring(2, 4));
    const day = parseInt(birthDate.substring(4, 6));

    if (month < 1 || month > 12) {
      setIsValid(false);
      setErrorMessage('Mes inválido en la CURP');
      return false;
    }

    if (day < 1 || day > 31) {
      setIsValid(false);
      setErrorMessage('Día inválido en la CURP');
      return false;
    }

    // Check for valid days in each month
    const daysInMonth = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    if (day > daysInMonth[month - 1]) {
      setIsValid(false);
      setErrorMessage('Día inválido para el mes especificado');
      return false;
    }

    // Validate gender
    if (gender !== 'H' && gender !== 'M') {
      setIsValid(false);
      setErrorMessage('Género inválido en la CURP (debe ser H o M)');
      return false;
    }

    // Validate state code
    if (!STATE_CODES.includes(state)) {
      setIsValid(false);
      setErrorMessage('Código de estado inválido en la CURP');
      return false;
    }

    // Basic check digit validation (simplified)
    if (!/^[A-Z0-9]$/.test(checkDigit)) {
      setIsValid(false);
      setErrorMessage('Dígito verificador inválido');
      return false;
    }

    setIsValid(true);
    setErrorMessage('');
    return true;
  };

  // Format CURP as user types
  const formatCURP = (input: string) => {
    // Remove all non-alphanumeric characters
    let cleaned = input.replace(/[^A-Z0-9]/gi, '').toUpperCase();
    
    // Limit length to 18 characters
    if (cleaned.length > 18) {
      cleaned = cleaned.substring(0, 18);
    }

    return cleaned;
  };

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const rawValue = e.target.value;
    const formatted = formatCURP(rawValue);
    
    setFormattedValue(formatted);
    onChange(formatted);
    validateCURP(formatted);
  };

  // Update formatted value when prop changes
  useEffect(() => {
    if (value !== formattedValue) {
      const formatted = formatCURP(value);
      setFormattedValue(formatted);
      validateCURP(formatted);
    }
  }, [value]);

  // Get gender from CURP
  const getGender = (curp: string) => {
    if (curp.length >= 11) {
      return curp.substring(10, 11) === 'H' ? 'Hombre' : 'Mujer';
    }
    return '';
  };

  // Get birth date from CURP
  const getBirthDate = (curp: string) => {
    if (curp.length >= 10) {
      const datePart = curp.substring(4, 10);
      const year = '19' + datePart.substring(0, 2);
      const month = datePart.substring(2, 4);
      const day = datePart.substring(4, 6);
      return `${day}/${month}/${year}`;
    }
    return '';
  };

  return (
    <div className="relative">
      <input
        type="text"
        value={formattedValue}
        onChange={handleInputChange}
        placeholder="ABCD123456HABCDEF12"
        className={`${className} ${!isValid ? 'border-red-500 focus:border-red-500' : 'border-gray-300 focus:border-blue-500'}`}
        required={required}
        maxLength={18}
        autoComplete="off"
      />

      {/* Error message */}
      {!isValid && errorMessage && (
        <div className="mt-1 text-sm text-red-600">
          {errorMessage}
        </div>
      )}

      {/* Valid CURP indicator */}
      {isValid && formattedValue && (
        <div className="mt-1 text-sm text-green-600 flex items-center">
          <svg className="w-4 h-4 mr-1" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
          </svg>
          CURP válida - {getGender(formattedValue)} - {getBirthDate(formattedValue)}
        </div>
      )}

      {/* Help text */}
      <div className="mt-1 text-xs text-gray-500">
        <div>Formato: 18 caracteres alfanuméricos</div>
        <div>Ejemplo: GODE561231HABCDEF12</div>
      </div>
    </div>
  );
}
