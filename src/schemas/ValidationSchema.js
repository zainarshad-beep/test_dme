import * as Yup from "yup";

export const validationSchema = Yup.object().shape({
  email: Yup.string()
    .email("Invalid email format")
    .max(16, "Email cannot exceed 16 characters") // Updated to match requirements
    .required("Email is required"),
  password: Yup.string()
    .min(4, "Password must be at least 4 characters")
    .max(8, "Password cannot exceed 8 characters") // Updated max length and error message
    .required("Password is required"),
});

export const addcategoryValidationSchema = Yup.object({
  categoryName: Yup.string()
    .required("Category name is required")
    .test(
      "no-leading-space",
      "Category name cannot start with a space",
      (value) => !/^\s/.test(value)
    ),
  image: Yup.mixed().required("Image is required"),
});


export const addsubCategorySchema = Yup.object().shape({
  subcategoryName: Yup.string()
    .required('Subcategory name is required')
    .matches(/^[a-zA-Z0-9\s]+$/, 'Subcategory name must be alphanumeric')
    .max(64, 'Subcategory name must be at most 64 characters')
    .test(
      'no-leading-trailing-space',
      'Subcategory name cannot start or end with spaces',
      (value) => !value || value === value.trim()
    ),
  categoryName: Yup.string().required('Category is required'),
  image: Yup.mixed()
    .required('Image is required')
    .test('fileSize', 'Image must be less than 3MB', (value) => {
      if (!value) return false;
      return value.size <= 3 * 1024 * 1024;
    })
    .test('fileType', 'Only image files are allowed', (value) => {
      if (!value) return false;
      return value.type.match('image.*');
    }),
});
