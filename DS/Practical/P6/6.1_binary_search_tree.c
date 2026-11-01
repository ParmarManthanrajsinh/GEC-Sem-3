/*
 * Practical 6.1: Binary Search Tree Creation
 * Menu driven program that creates a binary search tree by inserting nodes
 * and displays the created tree using in-order traversal.
 */

#include <stdio.h>
#include <stdlib.h>

struct node
{
	int data;
	struct node *left;
	struct node *right;
};

struct node *create_node(int data)
{
	struct node *new_node = (struct node *)malloc(sizeof(struct node));

	new_node->data = data;
	new_node->left = NULL;
	new_node->right = NULL;

	return new_node;
}

struct node *insert(struct node *root, int data)
{
	if (root == NULL)
	{
		return create_node(data);
	}

	if (data < root->data)
	{
		root->left = insert(root->left, data);
	}
	else if (data > root->data)
	{
		root->right = insert(root->right, data);
	}
	else
	{
		printf("%d already present, not inserted.\n", data);
	}

	return root;
}

void inorder(struct node *root)
{
	if (root == NULL)
	{
		return;
	}

	inorder(root->left);
	printf("%d ", root->data);
	inorder(root->right);
}

int main()
{
	struct node *root = NULL;
	int choice, value;

	while (1)
	{
		printf("\n--- Binary Search Tree Menu ---\n");
		printf("1. Insert a node\n");
		printf("2. Display tree (in-order)\n");
		printf("3. Exit\n");
		printf("Enter choice: ");
		scanf("%d", &choice);

		switch (choice)
		{
			case 1:
				printf("Enter value: ");
				scanf("%d", &value);
				root = insert(root, value);
				break;
			case 2:
				if (root == NULL)
				{
					printf("Tree is empty.\n");
				}
				else
				{
					printf("In-order: ");
					inorder(root);
					printf("\n");
				}
				break;
			case 3:
				exit(0);
			default:
				printf("Invalid choice.\n");
		}
	}

	return 0;
}

/*
 * Output:
 * --- Binary Search Tree Menu ---
 * 1. Insert a node
 * 2. Display tree (in-order)
 * 3. Exit
 * Enter choice: 1
 * Enter value: 50
 * Enter choice: 1
 * Enter value: 30
 * Enter choice: 1
 * Enter value: 70
 * Enter choice: 1
 * Enter value: 20
 * Enter choice: 1
 * Enter value: 40
 * Enter choice: 1
 * Enter value: 60
 * Enter choice: 1
 * Enter value: 80
 * Enter choice: 2
 * In-order: 20 30 40 50 60 70 80
 * Enter choice: 1
 * Enter value: 40
 * 40 already present, not inserted.
 * Enter choice: 3
 */
