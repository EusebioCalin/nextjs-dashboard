'use server';
import bcrypt from 'bcrypt';
import { z } from 'zod';
import postgres from 'postgres';
import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';
import { signIn } from '@/auth';
import { AuthError } from 'next-auth';

const sql = postgres(process.env.POSTGRES_URL!, { ssl: 'require' });

const FormSchema = z.object({
  id: z.string(),
  customerId: z.string({
    invalid_type_error: 'Please select a customer',
  }),
  amount: z.coerce.number().gt(0, { message: 'Amount must be a positive number' }),
  status: z.enum(['pending', 'paid'], {
    invalid_type_error: 'Please select an invoice status',
  }),
  date: z.string(),
});

const CreateInvoice = FormSchema.omit({ id: true, date: true });

export type State = {
  errors?: {
    customerId?: string[];
    amount?: string[];
    status?: string[];
  };
  message?: string;
  success?: boolean;
};

export async function createInvoice(prevState: State, formData: FormData) {

  const validatedFields = CreateInvoice.safeParse({
    customerId: formData.get('customerId'),
    amount: formData.get('amount'),
    status: formData.get('status'),
  });

  // If form validation fails, return errors early. Otherwise, continue.
  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Create Invoice.',
    };
  }

  // Prepare data for insertion into the database
  const { customerId, amount, status } = validatedFields.data;

  console.log({ customerId, amount, status });
  console.log(typeof amount);
  const centsAmount = amount * 100; // Convert dollars to cents
  const date = new Date().toISOString().split('T')[0];
  try {
    await sql`
    INSERT INTO invoices (customer_id, amount, status, date)
    VALUES (${customerId}, ${centsAmount}, ${status}, ${date})
  `;
  } catch (error) {
    // We'll also log the error to the console for now
    console.error(error);
    return {
      message: 'Database Error: Failed to Create Invoice.',
    };
  }
  revalidatePath('/dashboard/invoices');
  redirect('/dashboard/invoices');
}

// Use Zod to update the expected types
const UpdateInvoice = FormSchema.omit({ id: true, date: true });

export async function updateInvoice(id: string, prevState: State, formData: FormData) {
  const validatedFields = UpdateInvoice.safeParse({
    customerId: formData.get('customerId'),
    amount: formData.get('amount'),
    status: formData.get('status'),
  });

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
      message: 'Missing Fields. Failed to Update Invoice.',
    };
  }

  const { customerId, amount, status } = validatedFields.data;
  const amountInCents = amount * 100;

  try {
    await sql`
        UPDATE invoices
        SET customer_id = ${customerId}, amount = ${amountInCents}, status = ${status}
        WHERE id = ${id}
      `;
  } catch (error) {
    // We'll also log the error to the console for now
    console.error(error);
    return { message: 'Database Error: Failed to Update Invoice.' };
  }

  revalidatePath('/dashboard/invoices');

  return { success: true }
  // redirect('/dashboard/invoices');
}

export async function oldDeleteInvoice(id: string) {
  try {
    await sql`
    DELETE FROM invoices WHERE id = ${id}
    `;

    revalidatePath('/dashboard/invoices');

  } catch (error) {
    console.error(error);
  }
}

export async function deleteInvoice(id: string) {
  // throw new Error('Failed to Delete Invoice');
  try {
    console.log('Attempting to delete invoice with ID:', id);
    // throw new Error('Simulated error for testing purposes'); // Simulate an error for testing
    await sql`
    DELETE FROM invoices WHERE id = ${id}
    `;

    revalidatePath('/dashboard/invoices');
    return {
      message: 'Deleted invoice successfully',
      success: true,
    }
  } catch (error) {
    console.error(error);
    return {
      message: 'Database Error: Failed to Delete Invoice.',
      success: false,
    };
  }
}

export type AuthenticateActionState = {
  success?: boolean;
  message?: string;
  fields?: {
    email?: string;
  }
};

export async function authenticate(
  prevState: AuthenticateActionState | undefined,
  formData: FormData
): Promise<AuthenticateActionState> {
  const rawEmail = (formData.get('email') as string) || ''
  try {
    await signIn('credentials', formData);
    return { success: true };
  } catch (error) {
    if (error instanceof AuthError) {
      let message = ''
      switch (error.type) {
        case 'CredentialsSignin':
          message = 'Invalid credentials.';
          break;
        default:
          message = 'Something went wrong.';
      }
      return {
        success: false,
        message,
        fields: {
          email: rawEmail,
        }
      }
    }
    throw error;
  }
}

export type ActionState = {
  success?: boolean;
  message?: string;
  errors?: Record<string, string[]>;
  fields?: {
    name?: string;
    email?: string;
  }
};

const SignUpSchema = z
  .object({
    name: z.string().min(2, { message: 'Name must be at least 2 characters.' }),
    email: z.string().email({ message: 'Please enter a valid email address.' }),
    // password: z.string().min(6, { message: 'Password must be at least 6 characters.' }),
    password: z
      .string()
      .min(6, { message: 'Password must be at least 6 characters.' })
      .regex(/[A-Z]/, { message: 'Must contain at least one uppercase letter.' })
      .regex(/[a-z]/, { message: 'Must contain at least one lowercase letter.' })
      .regex(/[0-9]/, { message: 'Must contain at least one number.' })
      .regex(/[^A-Za-z0-9]/, { message: 'Must contain at least one special character.' }),
    confirmPassword: z.string().min(6, { message: 'Confirm password is required.' }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export async function signUp(
  prevState: ActionState | undefined,
  formData: FormData
) {
  const rawName = formData.get('name') as string || ''
  const rawEmail = formData.get('email') as string || ''
  const validatedFields = SignUpSchema.safeParse({
    name: rawName,
    email: rawEmail,
    password: formData.get('password'),
    confirmPassword: formData.get('confirmPassword'),
  });

  if (!validatedFields.success) {
    return {
      success: false,
      message: 'Invalid registration details.',
      errors: validatedFields.error.flatten().fieldErrors,
      fields: {
        name: rawName,
        email: rawEmail,
      }
    };
  }

  const { name, email, password } = validatedFields.data;

  try {
    const existingUser = await sql`
      SELECT * FROM users WHERE email = ${email?.toLowerCase()};
    `;

    if (existingUser.length > 0) {
      return {
        success: false,
        message: 'Email address is already in use.',
        errors: { email: ['Email address is already in use.'] },
        fields: {
          name: rawName,
          email: rawEmail,
        }
      };
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    await sql`
      INSERT INTO users (name, email, password)
      VALUES (${name}, ${email?.toLowerCase()}, ${hashedPassword});
    `;

  } catch (error) {
    console.error('Error during user registration:', error);
    return {
      success: false,
      message: 'An error occurred during registration. Failed to register user.',
      fields: {
        name: rawName,
        email: rawEmail,
      }
    };
  }

  redirect('/login?registered=true');
}